# UDesign v2.0.0 - decision record

Every question put to Kaleb, his answer, and its **provenance tag**.

| Tag | Meaning |
|---|---|
| `CANON` | Already written in the canon. Cite the line. No approval was needed or sought. |
| `APPROVED` | Inferred, extrapolated or invented, and Kaleb said yes on the date shown. |
| `REJECTED` | Put to Kaleb and declined. Recorded because the rejection is itself load-bearing. |
| `NEEDS-APPROVAL` | Still open. S1-S4 may not build on it as settled. |

Provenance governs approval, not topic - plan brief §4. A statement without a tag in this file is
not something a later segment may treat as decided.

---

## Round 1 - 2026-09-01

### D-01 · Profile differentiation · `APPROVED` 2026-09-01

**Question:** how far should v2.0.0 close the gap between the profiles' intended difference and
the shipped artifact?

**Answer: differentiate the primitives, not only the composition.** Kaleb chose the expensive
option over the recommended one. Composition-only was declined as insufficient.

**Evidence this decision was taken against:** `docs/v2/_investigation-A-profiles.md`.
Cost 7-13 eng-days, ~25-40 files, against 4-6 days for composition-only.

**Two corrections that survive into the plan regardless of scope, both re-verified by the
orchestrator** (`docs/v2/_orchestrator-verification.md`):
- `tests/token-contract.test.mjs:168` is scoped to `--motion-*` and would **not** fire on a
  density fork. Plan brief §3.2's stated constraint is true only for a motion fork.
- `tests/token-contract.test.mjs:129-130` asserts `--control-height: 44px` file-wide rather than
  per profile block, so a functional override to 36px passes today. **A live hole, independent of
  this decision.** It must be closed before any primitive fork, or the touch-target contract dies
  silently in one profile.
- `scripts/build.mjs:289-296` gates `--space-*` behind `emitPrimitives`, on for brand and omitted
  for functional (`:429`, `:431`). Density is currently **structurally unemittable**. Fixing this
  gate is a precondition of D-01, not an optional cleanup.

**Which axes fork is not settled by this answer.** See `NEEDS-APPROVAL: fork axes`, round 2.

### D-02 · The visual bans stay absolute · `APPROVED` 2026-09-01

**Question:** are the uppercase-mono-label and cold-slate-neutral bans absolute, or absolute only
in the presentation profile?

**Answer: both absolute, in both profiles.** `DESIGN.md:223`, `DESIGN.md:359` and `DESIGN.md:361`
stand as written. No profile-conditional exemption.

**Consequence, and it is the constraint that shapes D-01's implementation.** Investigation A
measured that the brutalist prototype's look is carried mainly by 50 `font-mono`, 8 `uppercase`
and 4 `tracking-wider` in one file, plus cold near-black greys. All of that is now permanently
out of scope. **The profiles therefore cannot be differentiated through typographic treatment or
palette temperature.** Everything D-01 buys must come from density, spacing rhythm, control
dimensions, border weight, radius, shadow and - if approved - motion.

This pairing is coherent, not contradictory: dense, tight, sharp and hard-edged is reachable
through the space scale and control geometry without touching a banned technique.

### D-03 · The boundary rule · `APPROVED` 2026-09-01

> **A fact belongs to `udesign-design-system` if a reader must know which version of the design
> system is installed in order to apply it correctly; otherwise it belongs to `udesign-docs`.**

Chosen over topic-based ownership and over "fix the inversions, keep the split". It is the only
rule tested that predicts both live failures - the six-way motion drift and the v1.3.1-vs-v1.5.0
stale pin. Full argument, ten ranked inversions, test answers and migration list:
`docs/v2/_investigation-B-boundary.md`.

**Corollaries approved with the rule:**
- The losing side keeps a pointer and a one-line applicability statement, never a restated
  paragraph. Already the org convention - `udesign-docs/AGENTS.md:76-87`.
- **Enforcement location is not ownership.** The package already tests WCAG contrast, a W3C-owned
  number.
- **`interface-responsiveness` is split, not moved.** `MOTION-SYSTEM.md` and `ENFORCEMENT.md`'s
  rule list come to the design system; `SKILL.md` and the other five references stay in
  `udesign-docs`. This follows from the rule rather than being a separate choice, and it preserves
  `globalvision/AGENTS.md:14` - the one routing instruction in the stack that was ever followed.
- The 100ms feedback floor stays in `udesign-docs`. Perception research outlives any release.

**Hard dependency, stated by Investigation B and accepted here:** the rule passes the
two-entry-point check **only if both `AGENTS.md` rewrites and the `package.json` `files` change
ship with the migration.** Deferring them as "cheap text edits for later" leaves content moved and
no route built to where it went, which is worse than the status quo. S1 may not split them out.

### D-04 · `udesignpages` is not a source of truth · `REJECTED` 2026-09-01

**Question:** ratify `udesignpages/public/design-system/README.md`'s visual-conviction block as
canon? It claims (`:18`) to be "Pulled from real UDesign sources, not invented" and is the only
substantial written statement of UDesign's *visual* conviction anywhere in the stack.

**Answer, verbatim:** *"noo this is stale even if some things are true udesign pages doesnt really
have business truth it was created by lower capable agents with more hallucination"*

**This is the most consequential answer of round 1 and it invalidates a planned foundation.**
Consequences, all binding on S1:

1. **Nothing in `udesignpages` may be cited as canon.** Not the visual-conviction block, not
   `patterns.html`, not the dated plan documents Investigation B extracted brand rules from
   (M11, M12 in its migration list are **struck**, not deferred). The block's own sourcing claim
   is not evidence; that is precisely the failure mode being described.
2. **D5's visual-conviction body has no sourced foundation as of this decision.** It cannot be
   written by citing that block. Where it comes from instead is `NEEDS-APPROVAL: visual
   conviction source`, round 2.
3. **It independently strengthens D1.** Investigation B found `patterns.html:38-49` - labelled
   "COPY these blocks into each client page" - ships a `.ud-btn` with **no `:active` state at
   all**, violating `udesign-contract.md:231` ban 16 and `DESIGN.md:318`. That artifact is now
   confirmed as low-trust output rather than a de facto standard, so the CSS component layer
   supersedes it outright with no reconciliation owed to it.
4. **A general rule falls out, and it should be written down in S1:** provenance is not
   established by a document asserting its own provenance. Agent-authored content in a consumer
   repo is evidence of what an agent did, never of what UDesign wants.

**Reading of the wider stack this forces:** the brand-voice extraction from
`udesign-docs/business/udesign-ground-truth.md` §5 is **unaffected** - it is edit-restricted canon
under `WEBDEV/CLAUDE.md` and was never sourced from `udesignpages`. That extraction stands.

---

## Round 2 - 2026-09-01

### D-05 · Which axes fork · `SUPERSEDED by D-19` 2026-09-02

> **Superseded.** The space-scale and control-height fork below was dropped in round 6 after a
> measurement showed it would deepen the problem it was meant to solve. **D-19 replaces it.**
> One part survives and is still binding: **motion does not fork.** Of the three preconditions,
> only #2 (the `:129-130` test hole) survives - it is a real defect independent of any fork and
> stays in Phase 0. #1 and #3 lapse with the token fork. Kept in full for the record.

**Original decision, 2026-09-01:**

**Space scale and control geometry fork. Motion does not.**

Forks per profile: `--space-*`, `--control-height`, border weight. ~8-9 eng-days, ~25-30 files.
Motion stays byte-identical, so `DESIGN.md:278` and `tests/token-contract.test.mjs:168` survive
untouched and no replacement invariant is needed. The full fork (motion included, 11-13 days, the
guarantee replaced by four numeric bounds) was offered and declined.

**Three preconditions this creates. All of them are S1.5's work.**

1. `scripts/build.mjs:429/431` - the `emitPrimitives` gate passes `true` for the brand block and
   omits it for functional, so `--space-*` is currently **structurally unemittable** in the
   functional profile. Nothing else in D-05 can happen until that gate opens.
2. `tests/token-contract.test.mjs:129-130` - the file-wide `assert.match` for `--control-height`
   and `--touch-target-min` becomes a per-block assertion. Until it does, the fork silently voids
   the touch-target contract in one profile. **This hole exists today, independent of D-05.**
3. **`--touch-target-min` stays 44px in both profiles.** A sub-44px `--control-height` in
   `operations` is legal only behind a `(pointer: fine)` guard. That guard is a new rule the
   system does not have, it is part of D-05's cost, and every consumer must honour it. Accepted
   knowingly - it was stated in the option Kaleb chose.

### D-06 · Visual-conviction sources, in precedence order · `APPROVED` 2026-09-01

Kaleb, verbatim: *"spec but mostly ground truth plus dictate"*.

1. `udesign-docs/business/udesign-ground-truth.md` - **primary.**
2. Kaleb's dictated words, recorded in this file with their date - see D-11.
3. `docs/superpowers/specs/2026-07-14-dual-design-system-spec.md` and `explorations/index.html` -
   **supporting only.** Usable, subordinate to the two above, never the sole basis for a claim.

`udesignpages` is excluded entirely, per D-04.

### D-07 · Profile names · `APPROVED` 2026-09-01

**`brand` → `presentation`. `functional` → `operations`.**

Both trace to existing text - `DESIGN.md:125` "presentation-led", `DESIGN.md:108` "Operational
tools", `spec:18` "operational ERPs" - so the names themselves are `CANON`; the choice between
candidates was Kaleb's.

The name carries the decision rule: **is this presented to someone, or operated by someone?**
That is the ambiguous-screen tiebreaker research §3.3 found missing, delivered in the identifier
rather than in a paragraph. Neither half reads to a model as the default, which was the documented
defect in `brand` (research §5.3).

**Breaking change.** `data-design="brand"` / `"functional"` are the shipped selectors and
GlobalVision pins them. Migration path: keep the old strings as selector aliases for one release
(one extra string per block at `build.mjs:429-438`), and carry a migration note.

### D-08 · Pin-once, promoted system-wide · `APPROVED` 2026-09-01

One profile per document, declared once at the root, never switched at runtime, never nested.
Promoted from the GlobalVision-scoped ratification at `udesign-contract.md:25`.

Consequent edits: `DESIGN.md:133` narrows to theme-only nesting; `README.md:72`'s runtime
switching is restricted to **review and documentation surfaces only** - the showcase legitimately
needs to display both, and it already works this way, so nothing is rebuilt.

The carve-out is a named boundary, not a judgement call. It matters more under D-05 than it did
before: once density and control height differ, a nested profile produces visibly broken layout
rather than merely inconsistent styling.

---

## Round 3 - 2026-09-01

### D-09 · Accent budget, per profile · `APPROVED` 2026-09-01

**Base rule - no approval needed.** Grounded in the observed catalog incident, research §7.7 A:
one accent-filled control per screen, not per card, not per section; a repeated element never
carries the accent.

**Per-profile extension - `APPROVED`, inferred not sourced.** `presentation` may spend one
accent-filled control per viewport. `operations` additionally forbids the accent anywhere in
chrome, navigation, or any repeated block.

**Approved wording for the `operations` clause (round 5, after the D-11 correction):**

> In `operations` the accent never appears in chrome, navigation, or any repeated block.
> **It marks the one action that commits work.**

The round-3 alternative - "a screen may legitimately have no accent-filled control at all" - was
put back to Kaleb in round 5 and **not selected.** It reads as an argument for less, which is the
reading D-11 corrects. S1 uses the positive-purpose form above and does not reintroduce the
scarcity phrasing.

### D-10 · Refusals: consolidate, plus the AI-tell rule · `APPROVED` 2026-09-01

The five ban lists across three repos (19 / 12 / 5 / 5 / 4 items, no stated precedence, only one
numbered) merge into a single numbered superset in `DESIGN.md`. See D-17 for how numbering works.

**Plus, approved as inference:** `udesign-ground-truth.md:144-147`'s *"Never: AI clichés /
AI-sounding phrasing"* extends from copy into the visual domain, naming the visual tells that read
as machine-generated - generic sans + slate + gradient, decorative gradients manufacturing
hierarchy, glassmorphism, uniform emphasis everywhere. The verbal half is `CANON` at `:144-147`;
the extension to visuals is `APPROVED`.

### D-11 · The positive conviction, and Kaleb's dictated correction · `APPROVED` 2026-09-01

**Approved statement: "Considered, not decorated."** Premium is shown through restraint and
precision, never through ornament. Nothing on the screen is there to look impressive; everything
is there because it is doing a job.

Translated from `udesign-ground-truth.md:139-141` ("does not position itself as the cheapest
option - prioritizes getting the garment, decoration method, and finished result right") and
`:142` ("premium, honest, direct, transparent - results over promises"). **The translation is
`APPROVED`, not `CANON`.** The sources state verbal tone; reading them as a visual position is
inference that Kaleb signed.

**Approved refusals - two of the three offered:**
- **Never cheap, generic, or template-made.** Never looks like it came out of a template someone
  else also bought. Pairs with `:139-141` - the visual form of the one business claim UDesign
  already refuses to make.
- **Never provisional, unfinished, or uncertain.** Nothing floating, nothing thin, no dead
  controls, no state that leaves you unsure the click registered. This makes the 100ms floor and
  the press rules read as consequences of a brand position rather than engineering hygiene.

**Explicitly rejected, with Kaleb's reason, verbatim:**

> *"1 and 3. Operations profile is known to be busy we vallue simplicity over minimalism so this
> is ok."*

"Never busy, loud, competing for attention" is **not** a UDesign refusal. The conviction is:

> ### UDesign values simplicity over minimalism.

Dictated, first-hand, and binding on S1. Consequences:

1. **Density is not a fault in `operations`.** A busy operational screen is correct. This is the
   conviction that *justifies* D-05's fork rather than merely permitting it - the fork exists to
   let a dense screen be dense properly, not to make one profile quieter than the other.
2. **"Simple" means legible and direct, not sparse.** Any v2 prose that treats emptiness,
   whitespace, or element count as a virtue contradicts an approved conviction. S1 should read
   its own draft against this sentence before shipping it.
3. This correction is why D-09's wording was re-asked in round 5. **Emphasis scarcity and content
   density are different axes.** Busy does not imply many accents. S1 must keep them separate in
   the prose, because conflating them is exactly the error the round-3 wording made.

**Amended, 2026-12-12 · `APPROVED` Kaleb, 2026-12-13.** Asked whether wave 1's calmer operations
screen (D-69) supersedes this conviction, amends it, or leaves it as it is, Kaleb chose "B. Amend
(Recommended)". "UDesign values
simplicity over minimalism" stays, and so do consequences 2 and 3. Consequence 1 now reads: operations
opens calm, at 44px rows; a product may ship compact (36px) as the default for its dense screens, like
the production table; the person's own Appearance choice wins over both. Lead's reading (a default,
stated as such): a product sets its own density through the appearance hook (`defaultDensity`) and may
open one named dense screen compact with `data-density-default="compact"` on its root, which yields to
any density the person chose (Δ-106, which amends D-70). He also said AI-built screens tend to show too
much and to prefer showing less (D-75). The original statement keeps its 2026-09-01 approval; the
amendment becomes `APPROVED` when he approves the built pages in the browser, both themes and 375px.

Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

### D-12 · Voice-in-the-UI · `CANON` - no approval needed

`udesign-ground-truth.md:142-147` governs interface copy verbatim. Premium, honest, direct,
transparent, results over promises; never corporate jargon ("B2B", "MOQ", "digitizing raster
matrix"); never AI clichés or AI-sounding phrasing including em-dashes; never false claims.

**The UI-specific extension was declined.** Errors saying what to do next, empty states saying
what to do, never blaming the user, labels naming the action - all offered, all **not selected**.
S1 may not write those rules. They are conventional interface-writing advice, not UDesign's
stated position, and the distinction is the whole point of the approval protocol.

Mechanical consequence worth taking: the em-dash ban becomes checkable across component source and
every instruction file, not only `DESIGN.md`. Today `scripts/lint-design.mjs:58` scans `DESIGN.md`
alone, which is why `AGENTS.md` contains nine em-dashes while banning them (research §1.8).

---

## Round 4 - 2026-09-01

### D-13 · The accent is named by role, never by colour · `APPROVED` 2026-09-01

In docs, code, class names and interface copy the accent is called **the accent**. Not "gold".

This recovers a rule already followed universally - there is no colour name anywhere in the
semantic token layer - that had only ever been *written down* in `udesignpages`, which D-04
excludes. The practice is `CANON`; the written rule is `APPROVED`. It is machine-checkable, so it
becomes a checker rule rather than an adjective.

### D-14 · Segmentation correction - S1.5 · `APPROVED` 2026-09-01

D-05 has no owner anywhere in `OPERATION.md` §3. **A new segment is inserted: S1.5 - Profile
Fork**, after S1 and before S2. It owns the token overrides, the `emitPrimitives` gate, the
per-block contract tests, and closing the 44px hole.

Rationale accepted: one coherent job with a hard verification (the functional block emits its own
space scale; a 36px override fails the presentation assertion and passes its own); it is S2's hard
dependency, and building the CSS layer against geometry still in motion is how the two drift apart
in week one; and it is a natural cut line - stop after S1.5 and the profiles are genuinely
different with no new CSS surface to maintain.

**Six segments: S0, S1, S1.5, S2, S3, S4.**

### D-15 · `udesign-ground-truth.md` gains a visual-tone line · `APPROVED` 2026-09-01

The **only** edit to the edit-restricted file in this entire operation. Approved verbatim in
round 5:

> **Visual tone:** considered, not decorated. Premium shows through restraint and precision,
> never ornament. Never cheap or template-made, never provisional or unfinished. Simplicity over
> minimalism: a dense working screen is correct.

The short two-sentence variant was offered and **not selected.** The final clause is the load
-bearing one: without it "restraint" gets read as "use less" and the `operations` profile is
quietly minimalised by the next agent that touches it.

Correct placement under D-03: a conviction that outlives any design release belongs in the docs,
not the package.

### D-16 · "Fastest in town" stays dropped · `REJECTED` 2026-09-01

`udesign-website/docs/seo/SEO_GROUND_TRUTH.md:85` lists "fastest in town" among the false claims
UDesign never makes; the distillation at `udesign-ground-truth.md:144-147` kept the other examples
and dropped that one. Restoring it was offered and **not selected.** It stays dropped.

Recorded because the *rejection* is load-bearing: a later agent will re-discover this gap and
treat it as an oversight to fix. It is not. It was put to Kaleb and declined.

---

## Round 5 - 2026-09-01

### D-17 · Ban numbering: append, never renumber · `APPROVED` 2026-09-01

`udesign-contract.md`'s existing **19 bans keep their numbers exactly.** `DESIGN.md`'s 12 and the
three shorter lists merge in as 20, 21, 22… wherever they are not already duplicates.

Nothing citing "ban 16" ever breaks. No mapping table, no migration note for this item, and the
merged list carries no renumbering risk. Both alternatives - logical regrouping with an old→new
mapping, and stable IDs like `FEEDBACK-01` - were offered and **not selected.** Both invalidate
every existing citation to buy tidiness.

**Consequence for S1:** the merged list will not be in a tidy thematic order. That is the accepted
cost. Group by theme with sub-headings if useful, but the numbers stay where they are.

### D-18 · GlobalVision detail: strip and leave a pointer · `APPROVED` 2026-09-01

`udesign-contract.md:249-317` - roughly 70 lines of GlobalVision implementation detail (lint rule
IDs, `e2e/helpers.ts`, BlockNote, B-18) inside an org-wide standard, forbidden by
`udesign-docs/AGENTS.md:51-53` and sent downward by D-03.

**Removed. One line replaces it, saying GlobalVision's implementation detail lives in
GlobalVision.** The content is preserved in `udesign-docs` git history and in the `v0.6.0` tag, so
nothing is lost and GlobalVision can lift it whenever it chooses.

Both alternatives declined: marking it "scheduled for removal in v0.8.0" ends the operation with a
documented violation of its own new rule still shipping, which is how the current five ban lists
came to exist; and writing GlobalVision's replacement copy directly contradicts the plan brief §5
scope line, *"its not your job to fix them."*

**Accepted cost, stated plainly:** GlobalVision's contract has a hole until someone there acts,
and that someone is not this operation. It goes in the migration notes.

---

## Derived, not asked

Decisions that follow necessarily from an approved rule. Not put to Kaleb, because the plan brief
§4 forbids asking a question whose answer was already derivable.

### Δ-01 · The gamification skill's "Level 3" is stale and gets corrected

`udesign-docs/skills/gamified-product-experience/SKILL.md:96` publishes "Level 3: rare major
achievement". `udesign-contract.md:155` and `DESIGN.md:276` both state Intensity 3 does not exist
and is not reachable through any published token.

Under **D-03**, a statement about what published tokens can produce is version-dependent, so the
design system owns it: `DESIGN.md:276` wins and the skill's Level 3 is corrected. Investigation B
raised this as a question for Kaleb; the boundary rule he approved answers it.

### Δ-02 · `udesignpages` migration items M11 and M12 are struck

Investigation B proposed promoting the `udesignpages` visual-conviction block (M11) and the brand
rules embedded in its dated plan documents (M12) into canon. **D-04 excludes that repo as a
source.** Both are struck, not deferred. S1 must not resurrect them.

### Δ-03 · `patterns.html` is superseded outright

`udesignpages/public/design-system/patterns.html:38-49`, labelled *"COPY these blocks into each
client page"*, ships a `.ud-btn` with **no `:active` state at all** - violating
`udesign-contract.md:231` ban 16 and `DESIGN.md:318`.

Under D-04 it is low-trust agent output, not a de facto standard. The CSS component layer (D1)
replaces it with **nothing owed to it in reconciliation.** Record as a migration note for
`udesignpages`; do not fix that repo (plan brief §5).

### Δ-04 · `interface-responsiveness` is split, not moved

Follows from D-03 and was stated in the option Kaleb approved. `MOTION-SYSTEM.md` and
`ENFORCEMENT.md`'s rule list (R1-R7) come to the design system; `SKILL.md` and the other five
references stay in `udesign-docs`. This preserves `globalvision/AGENTS.md:14` - the one routing
instruction in the whole stack that was ever actually followed.

### Δ-05 · `WEBDEV/CLAUDE.md`'s tag range is wrong and gets corrected

It states `udesign-docs` is tagged `v0.1.0`…`v0.4.0`. `git tag` returns through **`v0.6.0`**.
Verified by the orchestrator. The routing canon is two tags stale about its own canon. One-line
fix, no approval needed - it is a factual correction, not a change of position.

### Δ-06 · The installed skill copy must be re-installed, not just reconciled

Found 2026-09-02. `interface-responsiveness` is installed at `~/.claude/skills/` as a **full copy,
not a symlink**, byte-identical to `udesign-docs` (md5 verified) and therefore carrying the same six
drifted motion values as I1. It is the copy with runtime authority, since a skill loads by name from
the installed set rather than from either working tree.

Follows from Δ-04 and M1 rather than being a new choice: reconciling the source is already decided,
and a hand-taken copy does not follow its source. **S1's M1 gains a re-install step**, and the done
-state gains a check for it. Recorded because an agent reconciling `udesign-docs` would reasonably
believe the job finished and it would not have.

**Corrected 2026-09-26 (S1).** The premise was wrong. The installed directory is a Windows junction
into the `udesign-docs` working tree, not a copy: identical md5s meant one file seen twice. There is
no copy to re-install. It serves whatever `udesign-docs` has checked out, so reconciling the source
and merging it to `main` is sufficient.

---

## Nothing is left open

Every question raised by either investigation, and every question the plan brief §4 flagged as
approval-bound, has an answer above. No item in the plan carries `NEEDS-APPROVAL`.

**Round 6 (2026-09-02) reopened and replaced D-05.** See D-19 and D-20 at the end of this file.
Read D-19 before acting on anything D-05 says.

**Round 7 (2026-09-25) amended D-19** after GlobalVision field evidence. See D-21, D-22 and
Δ-07 through Δ-09 at the end of this file. Nothing is open after round 7 either.

The two items closest to the line, and why they are settled rather than soft:

- **D-11's positive conviction** is an agent's translation of verbal tone into a visual position.
  It is tagged `APPROVED`, not `CANON`, and D-11 says so explicitly. S1 must reproduce that tag
  when it cites the sentence - the distinction is the point.
- **D-09's per-profile extension** goes beyond what the incident grounds. Base rule `CANON`-by
  -incident, extension `APPROVED`. S1 must not blur the two into one unattributed paragraph.

---

## Round 6 - 2026-09-02

Kaleb reopened D-01/D-05 after reading the plan. His words:

> *"I think the agent will learn through their research that the goal might be to have 2 different
> products. brand identity should remain but i feel like this is putting too many constraints on
> both profiles and results in having 2 ok profiles rather than 2 distinguishable great looking
> profiles. I agree that bans are system wide."*

**D-02 is reaffirmed, not relaxed.** The bans stay system-wide. What changed is the diagnosis of
*why* the profiles read as similar, and it turned out to be measurable rather than a matter of
taste.

### The measurement that reopened it

The two profiles share the same **type scale shape**. Each step relative to that profile's own body
size:

| Step | presentation | operations | difference |
|---|---|---|---|
| display | 3.00x | 2.86x | -4.8% |
| h1 | 2.10x | 2.06x | -2.0% |
| **h2** | **1.60x** | **1.60x** | **0.0%** |
| h3 | 1.20x | 1.26x | +4.8% |
| body | 1.00x | 1.00x | - |

`h2` is identical. The operations profile is the presentation profile multiplied by ~0.875 and
nothing else. Combined with 21 of 30 identical light colour roles, an identical body typeface
(Geist in both), and locked motion, **the two profiles are one design at two zoom levels.**

**D-05 as scoped would have made this worse.** Tighter gutters and shorter controls on the same
curve is the same design at 80% zoom, for 8-9 days. Kaleb's read was correct.

### The finding underneath it

**The fork has only ever changed values. Nobody forked the structure.**

Verified: there is **no layout or page-shell primitive anywhere in the registry.** 27 components,
zero structural. `responsive-collection` swaps a table for cards; nothing owns the page. So
"composition" today means whatever the consumer invents, which is precisely how three catalogs
diverged from one template (research 7.1).

Stripe Dashboard and stripe.com share a brand and read as different products because their
*archetype* differs, not their spacing tokens.

### D-19 · The archetype fork · `APPROVED` 2026-09-02 · **supersedes D-05** · amended by D-22

> **Amended 2026-09-25 by D-22.** The claim below that "density now falls out of the app shell for
> free" was shown by field evidence to hold only for shell gutters. D-22 extends item 2 into
> `Card`, `Dialog` and `Sheet`. Everything else in D-19 stands.

The profile difference is structural, not dimensional. Four axes:

1. **Type scale shape forks.** `presentation` goes high-contrast (~3.5x display-to-body: drama).
   `operations` goes flat (~1.7x: instrument). This is the axis that kills the zoom effect, and it
   is ~7 tokens.
2. **Hierarchy mechanism forks.** `presentation` draws hierarchy from space and elevation, cards
   floating on canvas. `operations` draws it from structure: hairline grid, **0px radius** (down
   from the current 2px), zero elevation, elements butting against each other. Half-shipped already
   (shadows are off in functional) but never stated as a rule.
3. **Layout archetype forks.** See D-20.
4. **Numeric treatment forks.** Every number in `operations` uses `--font-data` with
   `tabular-nums`; `presentation` stays proportional. **Legal today** and currently used in only 2
   of 27 components (`metric-card`, `progress-ring`). Note this does not touch D-02: the ban at
   `DESIGN.md:223` is on *wide-tracked uppercase* mono labels, not on mono.

**Dropped from D-05:** the `--space-*` fork and the `--control-height` fork. Density now falls out
of the app shell for free, so paying for it twice in tokens is waste.

**Two consequences worth stating:**
- **The `(pointer: fine)` guard is gone**, and with it D-05's accessibility cost and its migration
  note. A desktop app shell can declare itself pointer-first at the shell level; individual controls
  no longer need a guard, and `--touch-target-min` and `--control-height` stay 44px everywhere.
- **The `emitPrimitives` gate is no longer a fork precondition.** The latent build bug at
  `build.mjs:471` (the standalone stylesheet honours primitives the dual one drops) is still a real
  bug and moves to Phase 0 as a correctness fix.

**What D-05 keeps:** motion still does not fork. `DESIGN.md:278` and
`tests/token-contract.test.mjs:168` survive untouched. That part of D-05 stands.

**Rejected alternative:** archetype fork *plus* the original D-05 token fork, at 12-14 days. Offered
and not selected, on the grounds that the app shell already delivers the density.

**Also rejected:** forking the body typeface (option 5 of five explored). Not banned, and both
profiles are Geist today, but it is the only lever that carries real brand-identity risk and the
other four reach the goal without it.

### D-20 · Two shells, both consumption models · `APPROVED` 2026-09-02

`PageCanvas` (centered max-width column, full-bleed sections, the page scrolls) and `AppShell`
(persistent sidebar, fixed viewport, panes scroll rather than the page, toolbar) ship as **React
primitives and as CSS classes**, so both consumption models get them.

**This is the direct answer to the catalog divergence.** Three agents invented three page structures
because the design system owns none. Shipping the shell is what makes "use the design system"
produce a correctly *structured* page rather than correctly *styled* fragments.

Registry grows from 27 components to 29, and `registry.json` from 28 items to 30.

**Accepted cost, stated plainly:** this grows the Phase 3 CSS layer's scope, which the plan
explicitly warns against inflating (plan 8, risk 2). The warning still stands for *controls* -
mirroring all 27 is still wrong. The shells are the exception, and they are the exception because
the failure that started this operation was a structural one, not a control-level one.

**Rejected:** React-only shells (halves the work but leaves `udesignpages`, the consumer that
actually diverged, with rules instead of components, and rules are what failed there the first
time). Also rejected: documenting the archetypes without shipping code, which is prose solving a
composition problem, the thing research 7.9 item 12 says does not survive contact with an agent.


---

## Round 7 - 2026-09-25

**Trigger:** [`_evidence-functional-density.md`](./_evidence-functional-density.md), committed
2026-09-23 as `ee7dab0`. Kaleb reviewed GlobalVision's parcel-tracking tool as "not optimized at all,
way too much spacing". The screen already followed the functional profile and passed `lint:design`
with zero violations. The evidence file left three candidate responses marked `NEEDS-APPROVAL`, which
made the plan's "nothing carries `NEEDS-APPROVAL`" untrue.

**Every claim in the evidence was re-verified against `master` on 2026-09-25:** `card.tsx:11,26,31`
pad with `p-6`; `dialog.tsx:30` sets `p-[var(--content-gutter-mobile)] ... sm:p-6` with `gap-4`;
`sheet.tsx:37` has the same shape.

### D-21 · The padding override fix goes in Phase 0, as a variable · `APPROVED` 2026-09-25

`dialog.tsx:30` and `sheet.tsx:37` move their breakpoint padding into a variable,
`p-[var(--dialog-padding)]`, so a single consumer `p-0` wins completely. Today tailwind-merge treats
`sm:p-6` and `p-0` as different classes: the override gives 0 on phones and 24px on desktop, and
nothing reports it. Seven GlobalVision dialogs have this problem right now.

**Phase 0, item 0.7.** It is a shipped bug of the same kind as the other four, and Phase 0 was
pulled forward precisely so shipped bugs stop shipping. It also becomes the hook D-22 uses.

**Rejected:** an explicit `inset="none"` prop. It adds a public API to document, test and mirror in
the CSS layer, only fixes the edge-to-edge case, and gives the density axis nothing to hook into.
**Rejected:** deferring to S1.5, which would keep the bug shipping for at least another segment.

### D-22 · A density axis inside the components · `APPROVED` 2026-09-25 · amends D-19

`Card`, `Dialog` and `Sheet` read their padding from one variable. `operations` (or `AppShell`) sets
it compact; `presentation` keeps 24px. **Only padding moves.** `--touch-target-min` and
`--control-height` stay 44px in both profiles, and D-19's reason for dropping the token fork (same
type curve means the same design at 80% zoom) is untouched.

**What it corrects in D-19:** item 2 (the hierarchy fork) now reaches inside the components, and the
phrase "density falls out of the app shell for free" is withdrawn. The shell handles gutters; the
components handle their own internals. The GlobalVision measurement is the evidence: 1 of 7
tracking events visible before the local fix, 7 of 7 after, and none of the waste was in a gutter.

**Plan item 2.7. S1.5 grows by about a day, to 7-9 engineering days.**

**Rejected:** letting S1.5 prototype first. The field measurement already exists. **Rejected:**
leaving D-19 as it was, which would make "use the design system" produce a spacious operations
screen by default. That hurts P1.

### Derived in round 7, not asked

**Δ-07 · Two checker rules join Phase 4.** From the evidence's third candidate. Neither makes a
claim about UDesign; both are countable, catch real shipped bugs, and fit `ENFORCEMENT.md:5`.
(8) flag `p-0`/`px-0`/`py-0` passed to a component whose base class has a breakpoint-prefixed
padding. D-21 fixes the registry's own `Dialog`/`Sheet`, but consumers carry local forks, so the
rule still pays. (9) flag Tailwind class names assembled with `.replace()` or template strings from
other class names. Tailwind only generates classes that appear literally in source.

**Δ-08 · S1 cuts the next `udesign-docs` minor tag, not `v0.7.0`.** `v0.7.0` (2026-09-11) and
`v0.8.0` (2026-09-13) were cut for Invoice Ninja platform docs while S1 was waiting. Both touched
only `platform/invoice-ninja.md`, so nothing S1 depends on moved. S1 cuts whatever the next minor
is when it gets there: **`v0.9.0` as of 2026-09-25.** The handoff no longer hard-codes a number.

**Δ-09 · Registry fixes do not reach GlobalVision's `Card` or `Dialog`.** Its
`components/ui/card.tsx` and `dialog.tsx` are local shadcn v4 forks, not the `@udesign` registry
versions its `components.json` points at. Recorded as migration note MN-9. Not scheduled: plan
brief §5 keeps consumer fixes out of scope.

---

## Round 8 - 2026-09-26 (S1, after the branch review)

### D-23 · Ban 4 is scoped by profile · `APPROVED` 2026-09-26

Ban 4, carried verbatim from the contract, said `--shadow-1/2/3` are "for true overlays only". The
contract was written for GlobalVision, which is operations-only, so the sentence was never tested
against `presentation`. Applied system-wide it contradicts D-19, where presentation draws hierarchy
from space and elevation. **Ban 4 keeps its number and still bans raw shadow utilities everywhere;
the overlays-only clause applies to `operations` (ban 21 states it), and `presentation` may elevate
cards.** Rejected: keeping ban 4 absolute, which would force D-19's elevation onto surface and border
alone.

### D-24 · `udesign-docs` v0.9.0 is cut in S1 and pairs with design system v2.0.0 · `APPROVED` 2026-09-26

`udesign-docs` links the design system at `v2.0.0`, which S4 tags. Cut `v0.9.0` now and state the
pairing in `udesign-docs/AGENTS.md`: a product pinned below `v2.0.0` stays on `udesign-docs` `v0.8.0`
or earlier and moves both pins together. The links resolve when `v2.0.0` exists. Rejected: holding
the tag until S4, which only moves the dead links to the other repo.

### D-25 · The provenance rule is written into `knowledge-governance.md` · `APPROVED` 2026-09-26

D-04 item 4, in its own words: provenance is not established by a document asserting its own
provenance; agent-authored content in a consumer repository is evidence of what an agent did, never
of what UDesign wants.

### Recorded in S1, not asked

- **Bans 1 and 2 were generalized on the move.** Ban 1's GlobalVision paths became examples ("for
  example `app/`, `components/`, `lib/`"); ban 2 lost "The default palette will be deleted from the
  Tailwind theme; these classes will not compile", which is GlobalVision implementation detail and
  goes with D-18. The banned artifacts themselves are unchanged.
- **Ban 26 is countable.** D-10's "uniform emphasis everywhere" is written as "more accent-filled
  controls than 'Emphasis and hierarchy' allows", so it cannot be read as asking for more accent.


---

## Round 9 - 2026-09-26 (master orchestrator, between S1 and S1.5)

### D-26 · The checker runs before the CSS layer · `APPROVED` 2026-09-26

**Segment order from here: S1.5, S3, S2, S4.** Plan execution order: Phase 0, 1, 2, **4, 3**, 5.
Phase and item numbers are unchanged.

**Why.** Found in the pre-S1.5 gate check. Plan Phase 3 (S2) is verified by "a generated catalog page
built from the shipped classes passes the Phase 4 checker with zero findings". The Phase 4 checker is
S3, which S0's map scheduled after S2. S2 could not meet its own done-state. S0's reason for putting
S3 second, that the checker "needs the CSS layer to check HTML against", does not hold either: Phase
3.2 fixes the class names to the `.ud-btn` family already in use, so the checker can target them now.

**What it buys:** the checker lands a segment earlier; it becomes S2's acceptance test before S2
writes a line, and it watches S2 for building more than it should; the three-catalog proof runs
against today's `udesignpages` output.

**Still ordered after S1.5,** because one checker rule is "an operations screen sits in `AppShell`"
(migration note MN-3c), and S1.5 creates `AppShell`.

**Accepted cost:** if S2 adds a modifier class nobody anticipated, a checker rule may need a small
update in S2.

**Rejected:** keeping S2 before S3 and rewriting S2's verification to something it can meet alone.

This corrects S0's own segment map; S0's handoff explicitly permitted such corrections.

---

## Round 10 - 2026-09-26 (S1.5, after the prototype)

**Evidence:** a prototype built on the real `dist/tokens.css` showed one order screen composed the way
an agent composes it today, in both profiles, next to the proposed archetype (the client's view in
`PageCanvas`, the shop's view in `AppShell`), with the type ratios, radius, padding and numeric face
measured live from the render. Published as a private artifact,
`https://claude.ai/artifact/39cLxHx2WsUCM8BtDSiThW`; source on branch `v2/s1.5-prototype`.

### D-27 · The archetype's numbers · `APPROVED` 2026-09-26

D-19 and D-22 fixed the ratios and the axes; these are the values. Kaleb's verdict on the prototype:
**the two profiles read as two products.** So skip-list item 11 (the body typeface) stays unused.

1. **Type scale steps**, display / h1 / h2 / h3 against the profile's own body:
   `presentation` 3.5x / 2.5x / 1.75x / 1.25x on a 16px body; `operations` 1.71x / 1.43x / 1.21x /
   1.07x on a 14px body (24 / 20 / 17 / 15px). Every step differs from its counterpart by more than
   5%. Operations headings draw their hierarchy from weight (700, 700, 600, 600), not size.
2. **Compact padding: 12px** for `Card`, `Dialog` and `Sheet` in `operations`. The GlobalVision
   parcel fix landed on the same value. Presentation keeps its current padding.
3. **Presentation cards float on `--shadow-2`** instead of `--shadow-1`. This is D-19's "hierarchy
   from space and elevation" made visible. `--shadow-2` is `none` in operations, so ban 21 holds.

**Rejected:** 16px compact padding; keeping `--shadow-1` on presentation cards.

### Derived in round 10, not asked

- **Δ-10 · Radius utilities become variables.** The registry used `rounded-sm/md/lg` 18 times.
  Those are Tailwind theme aliases, so each consumer's config picked the radius and `--radius: 0px`
  could never reach a button. They become `rounded-[var(--radius-sm)]`, `rounded-[var(--radius)]`
  and `rounded-[var(--radius-lg)]`. `rounded-md` maps to `--radius` because the `DESIGN.md`
  frontmatter gives buttons `{rounded.md}` = 10px, which is `--radius`; Tailwind's unmapped
  `rounded-md` was 6px, so presentation controls move from 6px to the documented 10px.
- **Δ-11 · `--dialog-padding` becomes `--surface-padding`.** D-22 asks for one variable across
  `Card`, `Dialog` and `Sheet`, and a card reading `--dialog-padding` misnames itself to every agent.
  The variable is unreleased (S1 added it), so the rename breaks nothing. MN-10 is updated.
- **Δ-12 · The type scale is emitted as variables.** Before this, the scale reached only the
  `.ud-*` helper classes and component titles hard-coded `text-lg`, so the fork would have stopped
  at the helpers. Each profile block now emits `--text-display`, `--text-h1`, `--text-h2`,
  `--text-h3` and `--text-body`, and `CardTitle`, `DialogTitle`, `SheetTitle` read `--text-h3`.

## Round 11 - 2026-09-26 (S1.5, cut line 2)

**Evidence:** the cut-line-2 comparison, rendered only from the branch's registry and compiled
tokens, each screen its own document with the profile pinned on the root. Private artifact
`https://claude.ai/artifact/J7pXM5KvJfZC9C8MJ2UZPZ`. **Kaleb's verdict: two products. Cut line 2
is met.**

### D-28 · Table cells read `--surface-padding` vertically · `APPROVED` 2026-09-26

The render showed 52px table rows in both profiles: `TableCell` padded 16px on every side and the
44px floor is only a minimum. `TableCell` vertical padding now reads `--surface-padding` (fallback
16px), so operations rows sit on the 44px floor and presentation is unchanged. One more consumer of
D-22's one variable; no new token. **Rejected:** leaving tables for S2 or S4.

### Derived in round 11, not asked

- **Δ-13 · Semantic shadows never rendered.** Tailwind 3 compiles `shadow-[var(--shadow-N)]` as a
  shadow colour, so `Card`, `Dialog`, `Sheet`, `Select`, `Tooltip` and the `Slider` and `Switch`
  thumbs never showed their elevation in a Tailwind 3 consumer. They now use
  `[box-shadow:var(--shadow-N)]`, and a registry guard forbids the ambiguous form. Found only by
  rendering; no unit test could see it.


---

## Round 12 - 2026-09-26 (master orchestrator, closing S1.5)

### Δ-10 · S3's catalog proof needs a committed fixture · derived, not asked

Found in the pre-S3 gate check. Plan Phase 4 was verified by "flag the known-divergent catalog
(`019e34a7`) and pass the other two". **The divergent state was never committed.** Every version of
`udesignpages/public/019e34a7-.../index.html` in git (six commits, 2026-08-03 to 2026-08-27) has zero
`ud-btn-primary` usages; the two textual hits are the CSS rule definitions. All three catalogs now use
`ud-btn-secondary` on every card. Run as written, the proof would pass all three and prove nothing.

**Correction:** the verification splits into two halves, both required.
1. **No false positives:** the three real catalogs produce zero accent-budget findings.
2. **Catches the incident:** `tests/fixtures/catalog-divergent.html`, rebuilt from today's `019e34a7`
   with every repeated card CTA switched to `ud-btn-primary` as research 7.1 records, is flagged.

Derived rather than asked: it is test-fixture design that reconstructs a documented incident, and
makes no new claim about UDesign. The fixture lives in this repo so the proof survives changes to a
consumer that is out of scope (plan brief 5).

---

## Round 13 - 2026-09-26 (S3, the checker)

**Evidence:** every candidate rule was run over real consumer source before it was chosen:
GlobalVision's `app/`, `components/`, `lib/` and `hooks/` (572 files) and all of `udesignpages/public`
(95 pages). The rules and their scope are in [`docs/checker-rules.md`](../checker-rules.md).

### D-29 · Ban 14 covers a lone em-dash placeholder · `APPROVED` 2026-09-26

GlobalVision renders an empty value as a lone em-dash in 38 cells, as in `{item.frequency ?? "\u2014"}` written as the literal glyph. Asked
whether ban 14 covers that glyph. **Kaleb: it definitely applies.** No carve-out; the checker flags it
like any other em-dash. He added that GlobalVision is evidence, not a guide: it was built loosely by
many models, so a pattern being common there is no reason to narrow a rule (D-25). And the bans will
grow, to keep AI-looking UI out.

**Rejected:** exempting a string that is only the em-dash.

### Derived in round 13, not asked

- **Δ-14 · The shells' static-HTML class names.** `ud-page-canvas`, `ud-page-section` (plus
  `ud-page-section-band`), `ud-app-shell`, `ud-app-shell-sidebar`, `ud-app-shell-toolbar`,
  `ud-app-shell-panes`, `ud-app-shell-pane`. One rule generates all of them: `ud-` plus the React
  component's name in kebab case, a variant appended as `ud-btn-primary` appends one. An agent that
  knows the React component can therefore name the class without looking it up. S2 implements them;
  the `shell` rule reads `ud-app-shell` now.
- **Δ-15 · Eight rules ship, chosen by measurement.** Cut before shipping: the Δ-13
  `shadow-[var()]` rule, because GlobalVision is Tailwind 4.1.13, which compiles that form as a real
  `box-shadow` (Δ-13's bug is Tailwind 3 only); raw hex, whose hits in generated HTML are almost
  all swatch data that ban 3 permits; colour-only status and the `:focus` half of plan rule 2, which
  need judgement; plan rules 8 and 9, which no ban or `AGENTS.md` rule covers, so a finding could not
  name its rule. One exemption was proposed and withdrawn under D-29's reasoning: a `role="group"`
  `<div onClick>` stays a finding.
- **Δ-16 · Two decisions share the ID Δ-10.** Round 10's Δ-10 (radius utilities become variables,
  cited by MN-13) and round 12's Δ-10 (the committed catalog fixture, cited by plan Phase 4 and the S3
  handoff). The record is append-only, so neither is renumbered: cite them as "Δ-10 (radius)" and
  "Δ-10 (fixture)". The next derived ID is Δ-17.

---

## Round 14 - 2026-09-26 (S2, the component layer)

**Evidence:** a census of every class in `udesignpages/public` (95 pages), recorded in the S2 ledger,
and two acceptance pages rendered at 1280px and 375px from the compiled tokens.

### D-30 · The header lockup and confidential footer stay with the consumer · `APPROVED` 2026-09-26

`DESIGN.md` specs `header-lockup` and `confidential-footer`, and 66 pages hand-copy them. They get no
class in S2: no registry component exists to hold them in lockstep, they are not interactive, and
their consumer CSS carries zero checker findings. **Rejected:** shipping them without a React twin.

### D-31 · The component layer ships inside the compiled tokens · `APPROVED` 2026-09-26

Source `css/components.css`; `npm run build` appends it to `dist/tokens.css` and
`dist/tokens-functional.css` (a `udesignpages` page links the second). This is plan 3.4's
distribution: consumers copy the compiled file byte-identically and assert identity, the
`tools/sync-canon.mjs` pattern, and every page that already links a tokens file gets the classes with
no markup change. **Rejected:** a separate `components.css`, which every page would have to add.

### D-32 · The React registry wins over the `DESIGN.md` component frontmatter · `APPROVED` 2026-09-26

The frontmatter (`DESIGN.md` lines 60-100) and the registry disagree on five points: a hairline
border on `button-secondary`, a 1.5px ink border on `button-outline`, Montserrat 600 at 14.5px on
buttons, and card padding (20px against `--surface-padding`) and corners (10px against 16px). The
frontmatter is v1.x text that `patterns.html` copied; the registry is tested and was moved on purpose
by D-22, D-27 and Δ-10 (radius). Kaleb saw both rendered side by side. The static classes follow the
registry; **S4 corrects the frontmatter** to match. **Rejected:** moving the registry back toward
the frontmatter; classes that diverge from React on purpose.

### Derived in round 14, not asked

- **Δ-17 · No component rule is scoped by profile.** Plan 3.2 said to extend the build's scoped
  emission. Nothing needs it: every difference between the profiles that a class reaches arrives
  through a variable (`--surface-padding`, `--shadow-2`, `--text-*`, `--font-numeric*`), so one
  plain block serves both.
- **Δ-18 · The static layer owns `AppShell`'s `md:` breakpoints.** Static HTML has no `md:` prefix,
  so a pane template or a column nav written inline also applied on phones and widened the page to
  483px at 375px. Fixed with `--pane-columns` (read from 768px only) and a `nav` inside the sidebar
  laid out as a row, then a column from 768px. Found only by rendering.
- **Δ-19 · `ud-table-scroll` ships.** React wraps every `Table` in a focusable scrolling region;
  the first cut skipped it and a four-column table widened the page on a phone. Found by rendering.
- **Δ-20 · `ud-btn-ghost` ships without generator evidence.** `AGENTS.md` rule 5 prescribes `ghost`
  for toolbars and table rows, and `AppShellToolbar` (D-20) is where it lands; without it a static
  toolbar forces a generator to invent one. The next derived ID is Δ-21.


---

## Round 15 - 2026-09-26 (master orchestrator, closing S2)

### Δ-21 · Syncing the tokens file is not a no-op in `udesignpages` · derived, measured

MN-17 said syncing the compiled file "changes nothing on screen" because each page's inline rules
win. Measured in the gate check: seven real pages rendered three ways (today's hand-made tokens,
`master`'s pre-S2 `dist/tokens.css`, S2's) with computed styles compared on every element. The
token swap alone changes nothing. The component layer does: inline rules override only the
properties they set, so `min-height: 44px` reaches every `ud-btn` (38.5px to 44px, 45 buttons on
two catalogs, cards 5.5px taller) and the `ud-badge` on `patterns.html` gains a border. Screenshots
show the change is the intended touch-target minimum, not breakage. MN-17 now states it. The next
derived ID is Δ-22.

---

## Round 16 - 2026-09-29 (GlobalVision's design-system recommendations)

**Evidence:** GlobalVision's DS-V2 adoption ledger and UI polish sweep, each item confirmed in the
registry source, and every colour pair measured from `dist/tokens.css` in the four profile and theme
combinations. The per-item outcome is in `FUTURE-WORK.md` and the v3.0.0 changelog.

### D-33 · Ban 20 is a touch rule · `APPROVED` 2026-09-29

`Button size="compact"` already dropped to 36px on a desktop mouse while ban 20 said a hit area may
never be under 44px. Kaleb: desktop more compact, mobile keeps 44px. Ban 20 now covers touch
pointers and phones; on a fine pointer from `md`, a compact control may be `--control-height-compact`.
`AppShellToolbar` applies the compact tokens to its children there, so toolbar fields stop filling
the bar edge to edge. **Rejected:** a 52px toolbar with 44px controls everywhere.

### D-34 · These fixes ride v3.0.0 · `APPROVED` 2026-09-29

GlobalVision already runs `data-design="operations"` on v2.1.0, which meets the v3.0.0 gate.
**Rejected:** a v2.2.0 cut from v2.1.0 first.

### Derived in round 16, not asked

- **Δ-22 · The light focus ring was below its own 3:1 rule.** The accent base measured 2.1 to
  2.4:1 on every light surface. `--interactive-focus`, `--ring` and `--sidebar-ring` move to the deep
  accent (3.5 to 4.1:1). Dark themes keep accent 300.
- **Δ-23 · Hover and pressed are a ladder.** Operations light hover equalled the page floor (1.00:1),
  presentation hover equalled `--secondary` in both themes, and operations light pressed equalled
  `--secondary`, which left a secondary button with a scale-only press. Each step now differs from
  what it sits on; `tests/contrast.test.mjs` holds it.

### D-35 · Composition bans 28 to 32, and GlobalVision's layout rules promoted · `APPROVED` 2026-09-29

Kaleb: work on all ideas. GlobalVision's "Containment" (ratified there 2026-09-28) and card-grid rule
(2026-09-29) hold for every UDesign interface, so they move to `DESIGN.md` "Layout". Bans 28 to 32
name what the sweep kept finding. Each checker rule was measured on GlobalVision first:
`fill-as-text` 215 hits before its sweep and 194 after, each a contrast failure in one theme;
`toolbar-wrap` 4 before, 0 after; `press-missing` 1 real hit (its toggle group) once overlay
triggers and non-interactive roots were left out. A stripped `Card` (0 hits in both trees) and
`h-full` on a card (9 legitimate survivors) get no lexical rule; the layout audit measures ban 31.
**Rejected:** a lexical rule for bans 29, 31 and 32.

### D-36 · Phones get the nav in an off-canvas sheet · `APPROVED` 2026-09-29

The registry sidebar was a sideways row below `md`; canonical `udesign-docs`
`mobile-accessibility.md` says an off-canvas sheet from a menu control. Kaleb picked canon after
seeing both. `AppShellSidebar` hides below `md`; the reference screen renders one `Nav` in the
sidebar and in a `Sheet`. Static HTML does it with the native `popover` attribute, no script.
**Rejected:** an `AppShellMenu` part. Registry items pin each other by published tag, so it would
install a v2.1.0 `sheet` without this round's focus fixes. **Rejected:** a proposal to change canon.

### Derived in round 16, not asked (continued)

- **Δ-24 · Tailwind 3 has no pointer variants.** `pointer-coarse:` on `Button size="compact"` compiled
  to nothing here; it worked in GlobalVision only because that app runs Tailwind 4. The registry
  uses `[@media(pointer:coarse)]:`, which both compile. `scripts/test-registry.mjs` holds it.
- **Δ-25 · The close button cannot align with the title at 12px padding.** Centring a 44px target on
  a 15px title needs a negative top, and the scroll container then clips its focus ring, which is
  why GlobalVision reverted. The header reserves the space instead (`pr-10`, enough at every
  `--surface-padding`), so a long title never runs under it.
- **Δ-26 · No card-grid or dialog-body primitive.** `DialogContent`, `SheetContent` and `Card` already
  carry the one inset, and a card grid is two utilities (`columns-2`, `break-inside-avoid`). A
  component would add a name, not remove a decision.
- **Δ-27 · `Card` carries `data-slot="card"`,** the shadcn convention GlobalVision's audit selects,
  so one measurement runs on both sides.
- **Δ-28 · `SheetContent` is a flex column, not a grid.** A grid stretched its rows over the full height
  of a side sheet, so a nav floated mid-panel. Found only by rendering the phone nav. `SheetFooter`
  already expected a column (`mt-auto`). The next derived ID is Δ-29.

---

## Round 17 - 2026-09-29 (the accent as text)

### D-37 · Accent text is the accent's darker shade in light, lighter in dark · `APPROVED` 2026-09-29

`--primary` (#c79f6b) is a fill: as text it reads 1.8 to 2.4:1 on light surfaces, and GlobalVision
used it that way 102 times, udesignpages 101. Kaleb saw the options rendered: since dark themes
already use the lighter accent 300, light themes use a darker shade for text. `--primary-text` is
new primitive `accent.700` (#75522e, the value `--tone-brand-foreground` already had) in light and
accent 300 in dark, 5.2:1 or better on every surface. Fills, the focus ring, hover and the selected
marker keep their shades. **Rejected:** ink text with the accent moved to tiles, dots and bars
(adds elements Kaleb does not want); reusing `--tone-brand-foreground` (tones are statuses only).
`accent.deep`'s description said it was text-safe; it is 4.13:1 on white, now stated as 3:1-only.

---

## Round 18 - 2026-10-26 (Boutique's registry findings)

**Evidence:** issue #1, "Registry findings from building Boutique v1 (v3.1.2)". Each finding was
reproduced here before it was fixed: in the registry source, in Chromium on the showcase and the
reference screens, and for the Select cost in a performance trace. Shipped as release candidate
v3.2.0 with every entry open. Kaleb approved all eight on 2026-10-26, with round 19 ("Approve,
alerts quiet"), and the `DESIGN.md` sentence each adds or changes carries `APPROVED 2026-10-26`
and the entry's number.

### D-38 · A press scale transitions `transform` and `scale` · `APPROVED` Kaleb, 2026-10-26

**Question:** the nine registry controls that press with `active:scale-[var(--motion-press-scale)]`
transitioned `transform` only. Tailwind 4 compiles `scale-*` to the separate `scale` property, so
in a Tailwind 4 consumer (Boutique) the press jumped to its pressed size instead of easing over
`--motion-duration-instant`. Tailwind 3 (this repository's showcase) compiles it to `transform`,
which is why no test here saw it.

**Proposed:** every press-scaled control lists both properties, `transition-[transform,scale,...]`,
and `DESIGN.md` "Motion" states the rule for application code. `tests/motion-adoption.test.mjs`
fails on a registry or example class string whose press scale has no transition covering both;
`tests/component-css.test.mjs` holds the static classes to the same rule. **Not proposed:** a
checker rule for consumer code. A finding must cite a written ban, and this one has none yet.

### D-39 · A pending `Button` keeps its accessible name · `APPROVED` Kaleb, 2026-10-26

**Question:** with `pending`, the label sat in a `visibility: hidden` span to hold the button's
width. Visibility removes it from the accessibility tree, so a waiting button had no name at all,
and Boutique put an `aria-label` on every pending button to compensate.

**Proposed:** the label turns transparent (`opacity-0`) instead. It still holds the width and
stays the button's name, read with `aria-busy` as busy. `DESIGN.md` "Feedback primitives" says so
and that a pending button needs no `aria-label`. The component test compiles the utilities the
button uses with Tailwind and applies them in jsdom, because jsdom alone applies no Tailwind and
the old markup would have passed; the showcase test asserts the name in Chromium.

### D-40 · A dialog or sheet can hold or drop its close button · `APPROVED` Kaleb, 2026-10-26

**Question:** while a dialog's action runs (an order being sent, a launch), its close button must
not close it. `onOpenChange` could ignore the close, but the button still looked and focused as
enabled, and Boutique disabled it through the DOM (`lastElementChild.disabled = busy`), which
breaks the day the button stops being the last child.

**Proposed:** `DialogContent` and `SheetContent` take `closeDisabled` (the button renders
`disabled`, with the disabled surface and foreground roles) and `hideClose` (no button, for a
dialog whose footer offers the way out). Neither touches Escape or a press outside: Radix still
calls `onOpenChange(false)`, and the caller decides there. That keeps one owner for "may this close
now", which a prop that also swallowed Escape would split in two. `DESIGN.md` "Dialogs and sheets"
documents both, and the showcase's held dialog shows the pattern.

### D-41 · The close button's room is the title row's, not the header's · `APPROVED` Kaleb, 2026-10-26 · amends Δ-25

**Question:** Δ-25 gave the whole header `pr-10` so a long title never runs under the close
button. The padding also narrowed the description, so a warning block placed in it stopped 40px
short of the footer's buttons, measured in both profiles at 375px and 1440px.

**Proposed:** `DialogHeader` and `SheetHeader` reserve nothing. `DialogTitle` and `SheetTitle`
take `pr-10`, and a minimum height of 36px less `--surface-padding`, so the row after the title
starts 4px below the button's icon. The height only acts at operations' 12px padding, where the
description started 5px above the icon's bottom edge (a one-line title gains 9px there); a
presentation title is already taller. Δ-25's reason for not centring the button on the title still
holds, so the button stays where it is. With `hideClose` the title reserves nothing: the content
tells it through a React context, not a class. Measured in Chromium after the change: the block
and the footer share a right edge, and the description clears the icon by 4px or more, in both
profiles at both widths (`tests/e2e/showcase.spec.ts`).

### D-42 · The shell's rows are explicit at every width · `APPROVED` Kaleb, 2026-10-26

**Question:** below `md`, `AppShell` set no rows, so its two children (toolbar and panes) sat in
implicit `auto` rows that split a short page's spare height. Measured at 375x812 on the operations
reference screen with its panes emptied: the toolbar grew from 149px to 456px, and the static
`ud-app-shell` from 52px to 405px. Boutique overrode it at the call site
(`max-md:grid-rows-[auto_minmax(0,1fr)]`).

**Proposed:** `grid-rows-[auto_minmax(0,1fr)]` with no breakpoint, the rows `md` already had, and
`grid-template-rows: auto minmax(0, 1fr)` on `.ud-app-shell`. A long page still scrolls: with no
definite height the `1fr` row sizes to its content. Two panes stacked on a phone share the spare
height between them; a single pane takes all of it. The Playwright layout audit measures both
shells on a short phone page.

### D-43 · `native-select` joins the registry, with a rule for choosing it · `APPROVED` Kaleb, 2026-10-26

**Question:** an open Radix `Select` sets `pointer-events: none` on `<body>` (so a press meant to
close the list cannot reach what is under it) and `react-remove-scroll-bar` locks the page scroll
on `<body>` with an attribute and a custom property. Both make the browser restyle the whole page.
Boutique measured about 240ms per choice on an operations grid of about 3,800 elements on a phone
slowed down 4 times, against about 100ms with 10 rows.

**Measured here,** Chromium 149, the showcase plus 3,800 elements (4,146 in all), five choices:
the Radix `Select` restyled 63,266 elements in 15 full-page passes, three per choice (42,244 in 10
once D-45 ships). The new `NativeSelect` restyled 318 elements in all, the largest pass 18, with
no full-page pass: it changes nothing on `<body>`.

**Proposed:** a registry `native-select` (ban 9 allows a native control inside `components/ui`),
in `core`. It shares `SelectTrigger`'s tokens, height, radius, focus ring, hover, press, disabled
and invalid states and its chevron, and a component test fails the day `SelectTrigger` gains a
state `NativeSelect` lacks. Its text is 16px below `md`, as `Input`'s is, because iOS zooms the
page into a smaller field. `className` lands on the wrapper that holds the chevron, so a width
sizes both. `DESIGN.md` "Choosing a select": `NativeSelect` for long lists, dense grids of many
selects, and phones; `Select` when an option needs more than a line of text or the list must look
the same everywhere. **Not proposed:** a static `ud-` class, since no static page has needed a
select yet (`FUTURE-WORK.md`, classes on evidence only).

### D-44 · Select controls hover, and every field shows when it is invalid · `APPROVED` Kaleb, 2026-10-26

**Question:** `NativeSelect` was to share `SelectTrigger`'s hover and invalid states, and
`SelectTrigger` had neither. No field had an invalid state either: the showcase's invalid name
field looked like a valid one beside its error text.

**Proposed:** `SelectTrigger` and `NativeSelect` answer hover with `--interactive-hover`, as an
outline button does. `Input`, `Textarea`, `SelectTrigger` and `NativeSelect` draw their border in
`--tone-danger-foreground` under `aria-invalid="true"`. That role is 5.2:1 or better against the
field in every state and every surface a field sits on, in all four profile and theme pairs;
`--tone-danger-border` fell to 2.3:1 on the pressed surface and `--destructive` to 2.0:1 on the
dark pressed surface, so neither qualifies. `tests/contrast.test.mjs` holds 3:1. `FieldError` keeps carrying the reason
(ban 11). The variant is `aria-[invalid=true]:`, which Tailwind 3 and 4 both compile.

### D-45 · `dist/tokens.css` registers the scroll lock's property as non-inherited · `APPROVED` Kaleb, 2026-10-26

**Question:** while a `Select`, `Dialog` or `Sheet` is open, `react-remove-scroll-bar` sets
`--removed-body-scroll-bar-size` on `body[data-scroll-locked]`. An unregistered custom property
inherits, so clearing it restyled every element of the page. Boutique proposed
`@property --removed-body-scroll-bar-size { syntax: "*"; inherits: false; }` and registers it
itself. It is safe only if nothing reads the property below `<body>`.

**What reads it, checked:**
- The registry: no component, the static classes and the compiled tokens included.
  `scripts/test-registry.mjs` and `tests/token-contract.test.mjs` now fail if one starts to.
- `react-remove-scroll-bar` 2.3.8: only sets it. Its helper classes (`right-scroll-bar-position`,
  `width-before-scroll-bar`, `with-scroll-bars-hidden`) write the gap in pixels. Nothing else in
  `node_modules` reads it, `react-remove-scroll` and Radix included.
- Consumers, read-only: GlobalVision and `udesignpages` do not mention it; Boutique registers it
  and reads nothing.

**Measured,** Chromium 149, the showcase plus 3,800 elements, five Radix `Select` choices: full-page
style passes fell from 15 to 10 (three per choice to two) and restyled elements from 63,266 to
42,244. On a plain page the lock's removal alone restyled all 3,801 elements unregistered and one
registered. The two passes left come from `pointer-events: none` on `<body>`, which stays: it
keeps a press meant to close the list from landing on what is under it.

**Proposed:** ship it, from a new source file `css/registry.css` that the build appends to both
compiled files, with `initial-value: 0px` so that a read on `<body>` outside a lock gives 0px rather
than nothing. The cost is a changed meaning for any application CSS that reads the property below
`<body>` (a fixed header padding itself by the gap): it gets 0px. It must read it on `<body>`, or use
the library's helper classes. Browsers without `@property` ignore the rule and behave as before.

---

## Round 19 - 2026-10-26 (Boutique's appearance findings)

**Evidence:** the "Design-system changes" list in Boutique's appearance report (its participant
pages' standard, `docs/appearance.md` on Boutique's `feat/appearance-standard`), two items its builder
added to that list after the brief (D-57, D-58), and one from Kaleb directly (D-56). Each item was read
in Boutique's bridge and in UDesign Pages where it began, then reproduced here before it changed.
Kaleb approved all thirteen on 2026-10-26, "Approve, alerts quiet", answering D-48's default and
D-50's open item in the same words; the `DESIGN.md` sentence each adds or changes carries
`APPROVED 2026-10-26` and the entry's number. Shipped as release candidate v3.3.0. French typography, the report's tenth item, belongs to `udesign-docs` and is not
here.

### D-46 · A title follows the screen: fluid title roles · `APPROVED` Kaleb, 2026-10-26

**Question:** `.ud-display` and `.ud-h1` set literal sizes (56px and 40px in `presentation`) in
`dist/tokens.css`, outside any cascade layer, so a Tailwind 4 size utility on the same element never
won. UDesign Pages sizes its page titles and product names with a clamp in each page's own CSS (44
pages: `clamp(var(--text-h1), 7vw, var(--text-display))` and
`clamp(var(--text-h2), 5vw, var(--text-h1))`), and Boutique copied both inline (`DISPLAY_SIZE`,
`NAME_SIZE`). At 375px a 56px title takes three lines for a short French name.

**Proposed:** two roles, `--text-display-fluid` and `--text-h1-fluid`, declared in every block that
declares the scale. In `presentation` they are UDesign Pages' clamps: 40px and 28px on a phone,
56px and 40px from 800px. `operations`' flat scale (D-27) already fits a phone, so its fluid roles
are its fixed ones and GlobalVision sees no change. The `.ud-display` and `.ud-h1` helpers read
them, so a title needs no size of its own, and a consumer who wants one fixed title sets the role on
the element (`[--text-h1-fluid:var(--text-h1)]`), which beats inheritance whatever the layer. The
fixed roles keep their values and meaning. **Visible:** every `presentation` page that uses
`ud-display` or `ud-h1` without its own size gets the smaller title below 800px: in UDesign Pages
about 1,500 product pages whose `ud-h1` has no clamp, once they sync. **Rejected:** tokens only,
which leaves the inline size in place since the helper still wins; making `--text-display` itself
fluid, which would change a role's meaning and break the type-shape contract test.

### D-47 · A badge wraps inside its container when asked · `APPROVED` Kaleb, 2026-10-26

**Question:** `Badge` is `whitespace-nowrap`, so a long label in a narrow card ran past the card's
edge (ban 29), as on Boutique's product tiles at 375px. Boutique wraps it with its own classes
(`BADGE_WRAPS`). Wrap by default, or on request?

**Proposed:** on request, `wrap`: the label wraps inside its container (`max-w-full
whitespace-normal`, a long word breaks rather than overflows) and its lines get room
(`leading-tight`). One line stays the default because the consumers built on it: GlobalVision puts
about 140 badges directly in table cells, where a one-line status keeps its column wide and the
table scrolls; wrapping by default would let an automatic table layout squeeze those columns and
break statuses in two the day GlobalVision re-adds the component. A guard in
`scripts/test-registry.mjs` keeps one line the default. **Rejected:** wrapping by default, for that
reason; a static `ud-badge` twin, since no static page has a badge in a narrow card yet.

### D-48 · An `Alert` is a live region only when asked · `APPROVED` Kaleb, 2026-10-26

**Question:** `Alert` defaulted to `role="status"`, a live region, so every banner shown with the
page was also announced as news. Should an alert be live by default, or only when asked? Kaleb
decides the default when he answers this entry.

**The two consumers pull opposite ways, measured** (corrected after the review of PR 3: the first
record said GlobalVision passes a role on every alert that must announce, which was false):
- **Boutique wants quiet banners.** It passes `role="presentation"` on 22 of its 23 alerts, and relies
  on the live default once (`JoinForm.tsx`, the notice of a closed shop or an unreachable server).
- **GlobalVision relies on the announcement.** Its `components/ui/alert.tsx` is a local fork that
  defaults to `role="alert"`, and 33 of its 58 alerts (in `app`, `components`, `lib` and `hooks`) pass
  no role and so rely on that default, 15 of them danger alerts shown on a failure, such as "Failed
  to load jobs" in `app/[lang]/maintenance/beszel-update/page.tsx`. Its `components.json` has the
  `@udesign` registry and `core` installs `alert.tsx`, so re-adding either replaces the fork: with no
  live default those 33 stop being announced, and nothing fails.
- The showcase's one dependency was a test that found the dialog's alert by its role.

**Proposed:** no role by default. `live` (or `live="polite"`) gives `role="status"`, and
`live="assertive"` gives `role="alert"`, for an error that stops the work. A role passed explicitly
still wins. The alert carries `data-slot="alert"`, the shadcn hook GlobalVision's fork already has.
Cost: Boutique drops 22 workarounds and adds `live` once; GlobalVision adds `live="assertive"` to 33
alerts before it re-adds `alert` or `core`.

**The other choice:** a live default (`role="status"` as before, or `role="alert"` as GlobalVision's
fork), with `live={false}` for a banner shown with the page. Cost: Boutique keeps an opt-out on 22
alerts, written `live={false}` instead of `role="presentation"`; GlobalVision changes nothing if the
default is `role="alert"`. Either way the prop stays `live`, so only the default moves.

**Kaleb, 2026-10-26: "Approve, alerts quiet."** The default is no role, as proposed: an alert is a
live region only when it passes `live`. So Boutique drops its 22 `role="presentation"` and adds
`live` once, and GlobalVision passes `live="assertive"` on its 33 alerts that pass no role before it
re-adds `alert` or `core`.

### D-49 · `ChoiceGroup` joins the registry · `APPROVED` Kaleb, 2026-10-26

**Question:** the registry had no radio group, so Boutique built its own sizes, options and colours
from `choiceClass`, `radioKeys`, `sizes.ts` and `choices.css`, and UDesign Pages' size buttons have
the same defects Boutique fixed: uneven rows, a size alone on the last row, a surcharge inside a
button, an unavailable size marked by look only. Boutique also had to stop the arrow keys in the
group, because the gallery listened for them on the document.

**Proposed:** a registry `choice-group`, in `core`: a radio group of buttons with one Tab stop,
whose arrow keys (and Home and End) move and choose, skip what cannot be had, and stop at the group.
Each button holds its label alone; a choice that cannot be had is disabled, dashed, struck through,
and says so in words (`unavailableLabel`, English by default as `closeLabel` is). A note under the
group carries what the buttons do not, tied by `aria-describedby`. Colours are `variant="swatch"`:
the colour in a 44px circle, its name for a screen reader, a ring when chosen.

**Columns, measured in Chromium:** one row when every choice gets 4rem; otherwise rows of one count,
the last at most one shorter, never one alone, in the fewest rows; never a cell under the 2.75rem
touch target. Boutique's own rule took one more column than fits from 3 cells up; this generalizes
it to every width up to 12 columns, adds the range from 9.25rem where three cells keep the touch
target, and prefers fewer rows (ten sizes are 5 + 5, not five rows of two). The group writes the
columns of each of 13 ranges as custom properties and `css/registry.css` reads them in container
queries, so the layout needs no script and no Tailwind container plugin, and holds at first paint.
At 375px Boutique's cases come out as its standard says: 5 as 3 + 2, 6 as 3 + 3, 7 as 4 + 3. Below
9.25rem three choices leave one alone: nothing narrower keeps the touch target.

**Corrected after the review of PR 3:**
- A disabled group cleared its choice: the chosen size vanished while Boutique's kit rows were held,
  and the hidden input posted an empty value. The group's `disabled` now holds the choice and its
  chosen look (the other choices take the disabled surface; only a choice that cannot be had is
  dashed), and `name` posts as a native radio group: the chosen value, or nothing while nothing is
  chosen or the group is disabled.
- Rows of one count made long lists tall and erratic (22 choices at 343px stood in 11 rows of 2). They
  now give way when they would take two rows more than filling the rows: 22 are 5 + 5 + 5 + 5 + 2, and
  10 at 13rem are 4 + 4 + 2 rather than five rows of two. Up to 7 choices nothing changes.
- A size container is 0px wide wherever its parent's width comes from its content (a table cell, an
  inline-block, fit-content, a content-sized flex or grid item, an absolutely positioned box). The
  group writes three touch targets, 9.25rem, as `contain-intrinsic-inline-size` (one row of its
  choices where that is narrower), so it asks for that width there and lays out its rows in it.
  Fix round 2 (re-review N1): the first fix asked for a full row, but that width is also the group's
  least, so on a phone a plain div in a grid, a list item, a `fieldset` and the registry's dialog
  overflowed (eight sizes: 568px in 343px; five in the dialog: 352px in 322px, which scrolled
  sideways). Three touch targets fit them all: the group takes its parent's width there and wraps by
  the column rule, five sizes 3 + 2 in the dialog. Chromium tests at 375px hold both halves.

**Rejected:** a static `ud-` class, since the columns and the keys need script; columns from
Tailwind container variants, whose order Tailwind 3 and 4 do not guarantee; the arrow keys left to
propagate, which is what moved Boutique's gallery; a `min-width` floor for the group, which would push
it out of a narrow parent.

### D-50 · Spacing on the roles, ban 33, and the checker's `spacing-role` · `APPROVED` Kaleb, 2026-10-26

**Question:** `examples/presentation-order.tsx` spaced with `mt-5`, `gap-5` and `md:gap-12` (20px,
20px, 48px), so consumers copied values between the roles and the checker, with no rule for them,
passed them. `DialogHeader` and `SheetHeader` set 6px between a title and its description, which
Boutique's browser check of every gap found and had to exempt. `DESIGN.md` said only "use the shared
spacing roles".

**Proposed:**
- `DESIGN.md` "Layout" names the roles and the common pairs (a label and its control, a title and
  its description, `--space-2`; a heading and what it heads, the blocks of a section, `--space-4`),
  and ban 33 bans a value between them, a 2px or 6px stack included. A negative margin and a margin
  that sets an icon on a line of text align; they are not spacing.
- The example uses `mt-4`, `gap-4` and `gap-8`. `DialogHeader`, `SheetHeader` and `CardHeader`
  (the same 6px) use `gap-2`; the title row's minimum height loses the 2px, so the description
  still starts 4px under the close button's icon (D-41).
- `udesign-check` gains `spacing-role`, read in class strings only, never in copy or comments. It
  holds stacks (`space-y`, `gap-y`, a grid's or column's gap, vertical margins) to the roles at every
  step and leaves geometry alone: padding, an icon beside its label, an icon's nudge, a negative
  margin, `var()`, and the primitive folders.

**Calibration, measured read-only:** Boutique 7 (all on operations screens), GlobalVision 142 (126
of them 2px and 6px stacks, the rest 10px to 80px), `udesignpages` 0, the example 3 before its fix;
the full breakdown is in `docs/checker-rules.md`. A first cut that read every spacing utility found
57 and 498, mostly geometry, which is why padding, rows and icons are out. **Open for Kaleb:** if
2px and 6px text stacks in dense `operations` screens should stay, holding stacks only from 8px up
leaves GlobalVision 16 findings; it is one condition in `bin/rules.mjs`. **Rejected:** checking
padding, which would cry wolf on every field with an icon; checking the primitive folders, which
hold each component's geometry and which this repository tests itself.

**Kaleb, 2026-10-26: approved, "from 8px up".** The check watches the spacing between groups and
sections, so nothing under 8px is a finding, whatever the utility: a stack's 2 or 6px, a row's half
step, a margin on every side. From 8px up, a value between the roles is a finding in a gap, a stack
or a margin. (The first fix round still flagged `m-0.5` and `m-1.5`; the second dropped that, and no
count moved.) Ban 33 and the "Layout" rule say so, and the rule reads a JS string only when every word of it
reads as a class, so copy and URLs no longer count (review of PR 3). Measured again, read-only:
Boutique `main` 10 (was 17), its `feat/appearance-standard` 2 (was 7), GlobalVision 16 (was 142),
`udesignpages` 0, which means not read: its spacing is CSS, which no part of the rule reads
(`docs/checker-rules.md` has the breakdown).

### D-51 · Nothing empty takes room · `APPROVED` Kaleb, 2026-10-26

**Question:** Boutique found idle live regions (an empty `role="status"` waiting for a result) as
children of containers with a gap: empty, they still take the gap, so a form or a cart footer
carried an empty row. "Feedback primitives" said nothing about where a live region goes.

**Proposed:** the rule in "Feedback primitives": an idle live region stays in the page (a screen
reader only hears a region that was there before its words), outside any gap container, with the
margin on its words. The reference screen shows it: the proof's approval speaks in a status after
the action row. Boutique's browser check comes here as a layout audit on both reference screens at
both widths, with a case proving it sees the mistake. Run for the first time, it found one here: the
operations screen's navigation rendered an empty count beside four sections, inside the link's gap;
it renders no count now. **Rejected:** hiding an empty region with `display: none`, which takes it
out of the accessibility tree, so a polite one is not reliably read when its words arrive.

### D-52 · A presentation page's header · `APPROVED` Kaleb, 2026-10-26 · amends D-30

**Question:** each presentation consumer draws its own header. Boutique's standard sets one: the
lockup at left, at most one action at right ("Ce n’est pas vous ?"), one row at least a touch target
high, the same height whoever is on the page, so the title under it never moves when a person
arrives. UDesign Pages' 1,500 pages hand-copy a lockup header. D-30 kept the lockup with the consumer
because no React component could hold a static class in lockstep.

**Proposed:** `PageHeader`, in `page-canvas` (the presentation shell, so `core` has it), with its
static twin `ud-page-header`: the lockup as its children, one optional `action`, one row whose
height does not depend on the action, the action never wrapping, on `PageSection`'s column and
gutters. The lockup's own markup stays the consumer's, as D-30 said. The reference screens use it:
the React one with one action, "Mes commandes", where it showed three navigation links before, and
the static one with none, its catalogue line moved into the first section. **Rejected:** a slot for
navigation, which the rule leaves to the page.

### D-53 · A public-contact footer · `APPROVED` Kaleb, 2026-10-26

**Question:** UDesign Pages ends every page with UDesign's public contact (about 1,500 pages, by
hand), and Boutique copied it with its own `contact.ts`. `DESIGN.md` had only `confidential-footer`.

**Proposed:** `ContactFooter`, in `page-canvas`, and the static `ud-contact-footer`: a hairline, the
name and address in the label role, then the phone and the email as links a touch target high, with
a press and a ring, on the sections' column. Every value is a prop the page supplies, from its own
source of truth (for UDesign, `udesign-docs`' ground truth); the design system and its examples hold
placeholder data only. **Rejected:** shipping UDesign's contact in the component, which would put
business data in the design system and a second home for it.

### D-54 · One gallery, in the design system · `APPROVED` Kaleb, 2026-10-26

**Question:** UDesign Pages vendors Swiper 14.3.0 with its own `ud-gallery.js` and `ud-gallery.css`
(about 1,580 pages link them), and Boutique copied the skin verbatim and ported the script to React
(`Gallery.tsx`), with a test that compares the copy with UDesign Pages. Two copies drift; where
should the one source live, and can a page without React use it?

**Proposed:**
- The skin moves into `css/components.css`, so `dist/tokens.css` carries it as `ud-gallery`. Its
  rules outrank Swiper's whichever stylesheet loads last: UDesign Pages links the tokens before
  Swiper's stylesheet, a React app imports them after. The arrows are placed by a rule one class
  above Swiper's and above the arrow rule of UDesign Pages' own `ud-gallery.css`, so they stay
  centred whichever of those a page still links, in any order (fix round 1: placed through Swiper's
  `--swiper-navigation-top-offset`, they sat 14px high while the old file was linked). The
  thumbnails outrank Tailwind 3's preflight, which reset their surface.
- `gallery-core.ts` holds the behaviour: Swiper's options, the screen-reader words (French, or
  English for `<html lang="en">`, as UDesign Pages), the motion duration, the thumbnail that follows
  the photo, and the key routing (D-55). No React and no Swiper code, so both builds run it.
- A registry `gallery` (React, `swiper@14.3.0`, not in `core`) and `dist/ud-gallery.js`, a readable
  build from `js/ud-gallery.ts` that keeps `ud-gallery.js`'s markup and API (`udGallery(el)`,
  `markup`, `show`, `setPhotos`, `destroy`, auto-mount). Its `markup()` writes the same bytes as
  UDesign Pages' for every case its Python tests name, checked with `UDESIGNPAGES_DIR` set.
- Kept from UDesign Pages: three copies per photo through `srcSet` and `sizes`, an alt per slide,
  thumbnails named by their view, a square slide that holds its room (no layout shift on load, the
  same box on a colour change), dots that report only, arrows only on a mouse, and the standard
  duration, 0ms under reduced motion.

**Consequence:** the React Gallery is the first registry component to wear a static class.
`udesign-check`'s `press-missing` now reads a primitive that wears one as having that class's
press, as it already did for a borrowed variants helper. **Rejected:** a separate
`dist/gallery.css`, one more link for every page (D-31 rejected the same for the component layer);
the skin rewritten in Tailwind utilities, a second source for the same rules; bundling Swiper into
`dist/ud-gallery.js`, when UDesign Pages already vendors the exact release.

### D-55 · The gallery's keys: the gallery in focus or under the pointer · `APPROVED` Kaleb, 2026-10-26

**Question:** two behaviours of `ud-gallery.js` that Boutique found. Swiper's keyboard module
listens on the document, so with two galleries on screen one arrow key moved both; Boutique turned
the keyboard off on its kit's cards. And its default `pageUpDown` made Page Up and Page Down move the
photo and stop the page from scrolling; Boutique turned that off.

**Proposed:** Swiper's keyboard is off in both builds, and one listener per document routes the
arrow keys: to the gallery that has the focus, else to the one under the pointer, else to none.
Page Up and Page Down are never the gallery's. A key in a field, with a modifier, or already handled
(a choice group stops its own and prevents it) is left alone. Measured in Chromium on both builds:
two galleries side by side, the pointer's gallery alone moves, the focus wins over the pointer,
Page Down scrolls with the focus in a gallery, and an arrow on a choice group moves the choice and
no photo. **Rejected:** keeping Swiper's listener and toggling it per gallery on focus and hover,
which leaves two listeners live whenever the focus and the pointer are in different galleries.

**Fix round 1, behind a modal:** a gallery under the pointer never takes the keys once a modal
covers it. The browser can send the pointer's leave a frame after the modal opens, so an arrow
pressed at once moved the gallery behind it, in Chromium on both builds. The router now skips a
gallery in an `inert` or `aria-hidden` subtree, and one outside the dialog that holds the focus: a
`<dialog>`, an `aria-modal` element, or a role of `dialog` or `alertdialog`. The role is needed:
Radix marks its modal by role alone, and its `aria-hidden` never reaches a gallery, because it
leaves in view every subtree that holds a live region and Swiper's A11y puts one in each gallery.

### D-56 · A short head meets its first band at `--space-8` · `APPROVED` Kaleb, 2026-10-26

**Question (Kaleb, directly):** on a presentation page, a short head section (a title, a greeting,
one line) followed by a band gets `PageSection`'s full padding twice: 64px under the head, the
band's border, 64px above the band's content, 129px on a desktop. Kaleb found it too big; on a phone
the same break is 65px.

**Proposed:** `PageSection` takes `compact="top" | "bottom" | "both"`, the edge that meets its
neighbour at `--space-8` instead of the fluid padding. A head takes `compact="bottom"` and the band
after it `compact="top"`, so the two meet at 64px (65px with the band's border) at every width; the
other edges keep their padding. Static twins: `ud-page-section-compact-top` and
`ud-page-section-compact-bottom`. Each edge is still one class, so a consumer's `py-0` wins whole
(D-21). The presentation reference screen uses it between its order head and the garments band,
measured at 375px and 1440px. **Rejected:** a smaller padding for every section, which would
flatten the hierarchy that space draws in `presentation` (D-19).

### D-57 · A description list for specifications · `APPROVED` Kaleb, 2026-10-26

**Question (added to Boutique's list after the brief):** UDesign Pages' `.specs`, a `<dl>` on a
`max-content minmax(0, 1fr)` grid, rows `--space-3` and columns `--space-4` apart, within 72ch, the
label semibold and the value muted, is written twice: in the CSS `generate_selection.py` writes, and
in Boutique's `SpecsList`.

**Proposed:** a registry `description-list`, in `core`: `DescriptionList`, `DescriptionTerm` and
`DescriptionDetails`, UDesign Pages' values exactly, with its static twin `ud-description-list`.
Two additions: a `dt` and `dd` pair grouped in a `div`, as HTML allows, stays on the grid; and a long
value wraps inside its column instead of running past the list (ban 29). Measured in Chromium at
375px, React and static. **Rejected:** a component that takes the pairs as data, which would decide
the markup of a value for every consumer.

### D-58 · A skeleton where only phrasing content may go · `APPROVED` Kaleb, 2026-10-26

**Question (added to Boutique's list after the brief):** `Skeleton` renders a `div`. A price's
placeholder inside a `Pressable`, a `button` whose content must be phrasing, needs a `span`.

**Proposed:** `asChild`, the registry's way (`Button`, `Badge`, `Pressable`): the placeholder is
drawn on its one child, `<Skeleton asChild><span className="inline-block h-4 w-16" /></Skeleton>`,
which keeps the ref and `aria-hidden`. The `skeleton` item now depends on `@radix-ui/react-slot`,
which `core` already installs. **Rejected:** an `inline` prop that always draws an inline-block span,
which would cover a button but not a table cell or a list item.

---

## Round 20 - 2026-10-27 (Boutique's move to v3.3.0)

**Evidence:** "Design-system gaps" in Boutique's report of its move to v3.3.0 (`ds33-move-report.md`:
1 the options' prices, 2 the footer after a band, 3 the unavailable name, 4 the gallery's opening
photo), each reproduced here before it changed. The review of PR 4 sent the first fix round. Kaleb approved D-59 to D-61 on 2026-10-27 ("I approve
D-59, D-60 and D-61"): the `DESIGN.md` sentence each adds or changes carries `APPROVED 2026-10-27` and
the entry's number. Δ-29 is derived. Shipped as release candidate v3.4.0.

### D-59 · `ChoiceGroup variant="rows"`: options chosen by their detail · `APPROVED` Kaleb, 2026-10-27 · amends D-49

**Question:** Boutique's hoodie options carry long labels ("Broderie devant et dos", "Broderie devant
seulement") and a price each (79 $ and 53 $), and a participant chooses between them by price. As
D-49's side-by-side buttons, each holding its label alone, the price disappears and the labels
squeeze. Before its move to v3.3.0, Boutique showed full-width rows: a radio mark, the label at the
start, the price at the end.

**Proposed:** a third variant, `rows`, and a per-choice `detail` (a node, such as a price) shown at
the end of its row. One row per choice at every width; the label at the start, wrapping inside its
row; the detail at the end, beside the label while the label keeps its least room (8ch), else under
it, wrapping there only when it is longer than the row. The same radio group as the buttons: one Tab
stop, the arrow keys, Home and End, and a choice that cannot be had is dashed, struck through and
said in words. A row presses with the subtle scale, as a wide surface does. Its name is one piece,
"Broderie devant et dos, 79 $", or "Broderie au dos seulement, 59 $, Non disponible", so the price
is heard where it is seen. In rows the group is no size container: it reads no column query and
sizes as any block. D-49's "each button holds its label alone" stays for the buttons, and sizes
keep the button grid. Measured in Chromium at 375px and 1280px, and in its accessibility tree.
**Rejected:** each price in the note under the buttons, which needs a new string in Boutique and
sets each price apart from its option; a `detail` on the buttons, which would squeeze sizes further.

**Fix round 1 (review of PR 4): the rows draw as Boutique's did.** Boutique's option rows went through
its appearance review in `presentation`, so the rows now take their look: the text of where they sit
(16px on a 24px line on a page), a regular label, the detail semibold in the numeric pair, a ring
mark 2px thick that thickens to 5px when chosen, and Boutique's row heights (90px for the long
label at 375px). Measured against a copy of Boutique's picker in Chromium, at 375px and 1280px, light
and dark, `presentation` and `operations`: the text, the mark, the detail and every row's height and
position match. Six things remain different. Four are held by existing rules, the motion rule and
D-49; two, the comma in the name and a long detail moving under the label, are D-59's own:
- A row presses to 0.995 where Boutique's pressed to 0.97: `--motion-press-scale-subtle`, "a pressed
  large surface", and `DESIGN.md`'s Pressable rule (the control scale reads as a layout bug across a
  full-width surface).
- A held group keeps the chosen row's look, the others take the disabled surface, and only a choice
  that cannot be had is dashed (D-49, v3.3.0). Boutique dashed every row while it held and greyed
  all but the chosen one, which kept its chosen colours: the dashed borders are a visible difference
  while a group is held.
- A choice that cannot be had is struck through and says so in words (D-49); Boutique's options had
  no such state.
- With nothing chosen, the first row is the Tab stop, and Home and End jump (D-49); Boutique's rows had
  no Tab stop then.
- A screen reader hears "Broderie devant et dos, 79 $", a comma between the label and the price, where
  Boutique's name read "Broderie devant et dos 79 $". D-59's own, as D-49 names an unavailable choice
  "label, words".
- A detail too long to sit beside the label's least room (8ch) moves under the label, where Boutique's
  never wrapped and squeezed the label to a letter a line. D-59's own; with Boutique's prices nothing
  moves.
A falsy detail (`false`, `true`, `null`, `""`, what `price !== null && price` gives), a blank string and
an empty list are no detail: no box, no comma; `0` is one. An element that renders nothing still counts,
so pass `undefined` for none. Tested in Chromium against these numbers, and at 375px with a node, none, a falsy and a long
detail; the rows' CSS rule is pinned and its effect measured in a table cell and an inline-block.

### D-60 · One rule above the footer · `APPROVED` Kaleb, 2026-10-27 · amends D-53

**Question:** `ContactFooter` and `ud-contact-footer` always draw their top rule, so a page that ends
with a band draws two rules, the band's bottom border and the footer's top one. Boutique's appearance
review found it, and Boutique keeps one rule through a bridge on the footer's class (`ONE_RULE`).
UDesign Pages draws its footer's rule only where `main` does not end with a band.

**Proposed:** after a band that ends the page, the band's border is the rule and the footer draws
none. The band ends `main` (UDesign Pages' condition), ends `main`'s last block (Boutique's item
view, whose band is the last section of its article), or sits right before the footer (a
`PageCanvas` without `main`, as the reference screen is built). `PageSection variant="band"` marks
itself `data-band`, which the registry footer reads, as Boutique's bands already do; the static
footer reads `ud-page-section-band`. Measured in Chromium, registry and static, for each way a page
can end; a page that ends on the field keeps the footer's rule. A browser without `:has()` draws
two rules where the band is in `main`, as before; a band right before the footer is read without it,
by the registry footer and by the static one, whose rule for it stands apart (fix round 2).
**Rejected:** a `rule` prop on the footer, which every page would have to set by hand where the
page's own structure already says it.

### D-61 · A gallery's opening photo waits unless it is the page's main image · `APPROVED` Kaleb, 2026-10-27 · amends D-54

**Question:** the registry `Gallery` always loaded its opening photo at once, so a page of cards, each
with its gallery, fetched every card's photo with the page. Boutique's own gallery loaded it lazily
unless told otherwise.

**Proposed:** every photo waits until it is near, the opening one too (`loading="lazy"`), and
`priority` keeps the page's main image loading at once and fetched first (`fetchpriority="high"`).
The square slide holds its room either way, so nothing moves when a photo arrives. Measured in
Chromium: a card's gallery far below the screen fetches nothing until it nears; the main image is
not lazy, fetched first and loaded with the page. The plain-JS build keeps UDesign Pages' markup,
byte for byte as its generator writes it: its opening photo loads at once and the others wait, since
a product page's gallery sits at the top (fix round 1: `DESIGN.md` now says which build does what).
**Rejected:** a `loading` prop, which would let a page lazy-load its main image, the one photo that
must not wait.

### Derived in round 20, not asked

- **Δ-29 · An unavailable choice's name was two boxes.** Chromium named an unavailable choice
  "S , unavailable": the label and the words were two boxes of the button, and its accessible-name
  computation puts a space between boxes. The label is now hidden from the accessibility tree and
  the name is one box, "S, unavailable", as the swatch's already was; the label still shows, struck
  through. Measured in Chromium's own accessibility tree. The next derived ID is Δ-30.

---

## Round 21 - 2026-10-27 (the logo in every UDesign screen)

**Evidence:** Kaleb's request to put the actual UDesign logo in the corner of every page and Boutique,
standard across UDesign software. Boutique's header and sidebar typed "UDesign" in Montserrat, and
UDesign Pages' header drew a square "U" tile beside the typed name (`.ud-lock`); the website serves
the logo as an image. Kaleb supplied the master, `UDesignText.svg`
(`_UDESIGNS_ELEMENTS\ASSETS\LOGOS\WithText`). Status: open.

### D-62 · The lockup is the logo · `APPROVED` Kaleb, 2026-10-27 · amends D-30 and D-52

**Question:** D-30 kept the header lockup with each consumer because no component could hold a static
class in lockstep, and D-52 kept its markup the consumer's. Every consumer then typed its own: a
Montserrat word, a CSS "U" tile. None of them is the logo, and none could change with it.

**Proposed:** `Lockup` (registry `lockup`, in `core`) and its static twin `ud-lockup`: the official
logo as one SVG, the tile in the brand colour with black bars in every theme and the name outlined,
sized by height (2rem by default) so the width follows. The tile's tan is the image's own colour,
written in the SVG and not a token, as no theme changes it (`--primary` is a lighter tan in the dark
themes). The geometry is `UDesignText.svg`'s, number for
number. `variant="mark"` draws the tile alone. It is an image named "UDesign"; `title=""` hides it
where the page says UDesign beside it. `PageHeader` and an `AppShell` sidebar take it as children; the
static markup is the same SVG, documented in `css/components.css` and shown in
`examples/static-catalog.html`. **Rejected:** a typed name in Montserrat (what each consumer drew
by hand), and an `<img>` of the PNG, which cannot take the text colour and is 150 KB to draw 32 px.

**Ruled (Kaleb, 2026-10-27: "Yes perfect", on seeing the name in ink and in tan side by side):** the official file draws the name in the tan of the tile (`#c79f6b`). On a
light page that is 2.4:1 against white, under the 3:1 a large graphic needs and well under the 4.5:1 of
text, and the name is what tells a visitor whose page it is. The proposal fills the name with
`currentColor`: the ink on light pages, the light text on dark ones, and the tile stays the logo's own
colour. The ink name stands. A `tone` that draws the tan name only on a dark surface, where it is 7:1, was
the alternative and is not built.

---

## Round 22 - 2026-10-27 (Boutique's photos fill the square)

**Evidence:** Kaleb's screenshots of the Boutique item view, 2026-10-27: a photo with a background of its own
(a grey studio, a light grey sweep) sat in the card's margin as a box, with white bars beside a portrait one,
"contours which are ugly". Measured on Vietnam's 284 images: the 138 mockups are transparent, the 146 photos
opaque, 61 of them taller than square. Kaleb approved D-63 on 2026-10-27 ("I approve D-63, wording included"):
the `DESIGN.md` sentences it adds carry `APPROVED 2026-10-27` and the entry's number. Shipped as v3.6.0.

### D-63 · A photo with its own background fills the square, and the dots read the photo under them · `APPROVED` Kaleb, 2026-10-27 · amends D-54

**Question:** the gallery showed every photo whole inside the card's margin (`object-fit: contain`). A
cut-out reads well that way. A photo with a background of its own does not: it sits in the card as a box,
with bars of card beside it when it is not square. The dots, drawn in `--foreground`, would vanish on a
dark photo the day it reached them.

**Proposed:** a photo says how it meets the square. `fit: "cover"` fills the square edge to edge, its
thumbnail too, cropped to the square and keeping its `focus`, a CSS object-position (the centre by
default). `contain`, the default, is the gallery as it was. The page decides which photo is which, from
data it can check (Boutique measures each image and has the crops of the taller ones looked at); the
gallery never guesses, since only someone who sees the photo knows whether the crop keeps the garment. Over
a covered photo the dots read the photo under them once it has loaded, from a small drawing of it, and
turn white (`--on-dark-photo`) or ink (`--on-light-photo`) by what most of their box shows, against WCAG's
crossover luminance (0.179); on the card they keep the theme's. Both builds share the reading
(`watchTone` in `gallery-core.ts`); `dist/ud-gallery.js` writes the default markup byte for byte as before.
A covered photo can be seen whole, as Kaleb asked ("a view original picture button just in case, make it
subtle", and nothing wrapped around the full view): a quiet button in the square's corner, on a covered
photo only, opens a modal `<dialog>` with the photo as it is, fitted to the screen, over the backdrop, and a
button to close. Both builds make the button at mount (`showWhole`), so the markup does not change.
Measured in Chromium, both builds: the covered photo's box is the slide's, its thumbnail covers, the dots
are white on the dark fixture photo, ink on the light one kept by its top, and the theme's on the cut-out;
the whole view shows the photo uncropped at its own ratio, with no surface around it, moves no gallery
behind it, closes on Escape and on its button, and gives the focus back.
**Rejected:** guessing the fit in the browser from the photo's corners, which crops a narrow packshot to a
strip and cannot tell where a face is; a frosted pill behind the dots, which changes the look Kaleb asked
to keep; dots read once per gallery, which goes wrong on the next photo.

### Derived in round 22, not asked

- The two roles are new tokens, theme-stable as `--backdrop` is: the component stylesheet may not name a
  primitive (ban 1), and a mark over a photo answers the photo, not the theme.


---

## Round 23 - 2026-11-07 (a person's initial beside their name)

**Evidence:** Boutique's payment card is signed by the organizer: a circle with their initial and their name
beside it, like a sender. No component drew it, so Boutique would have drawn it by hand, as each consumer
once typed its own logo (D-62). Kaleb approved D-64 on 2026-11-07 ("Approve and release"): the `DESIGN.md`
entry carries `APPROVED 2026-11-07 D-64`. Shipped as v3.7.0.

### D-64 · A person's initial beside their name · `APPROVED` Kaleb, 2026-11-07

**Question:** a card that is signed by a person needs a mark for who signed it. The name alone reads as a
label, and each consumer would draw its own circle and its own rule for the letter.

**Proposed:** `Avatar` (registry `avatar`) and its static twin `ud-avatar`: the first initial of the person's
first word, uppercased with fr-CA rules, in a circle on the brand tone. It is decorative, `aria-hidden="true"`,
because the person's name is always written beside it and the avatar never stands alone. Two sizes: `md`
(2rem, the default) and `lg` (2.5rem, `ud-avatar-lg` in the static build). It is installed by name,
`@udesign/avatar`, and is not in `core`.

**Approved:** "Approve and release", Kaleb, 2026-11-07.

---

## Round 24 - 2026-11-15 (the task tool scenario)

**Evidence:** ECHELON, the owners' task tool in GlobalVision, read as a settings table: square hover blocks
on every row, statuses and codes on each line, no one-click done. The operations rules applied literally to
a list ticked through all day produced it. A clickable "Task tool" page in the showcase compared two routes
and their options; Kaleb reviewed it in a browser, in both themes and at 375px, and approved Route A with
its options on 2026-11-15, the tick animation included after watching it run. He added one change the same
day: agents' questions on Dev items reach Today in a block of their own. Work item: ECH-347. Shipped as
v3.8.0.

### D-65 · Task tool scenario · `APPROVED` Kaleb, 2026-11-15

**Question:** the six rules bind every operations screen the same way, but a list someone ticks through
fifty times a day needs other color, density and emphasis than a settings page. Should the system grow by
named adaptations, and is the task tool the first?

**Approved, the mechanism:** the system is a base that grows by scenario. The profile is the theme and
always governs; a scenario is a named, approved adaptation inside one profile for one kind of surface. It may
change color assignment (tokens only), density, emphasis budget, reaction size, and the default rules its
decision names as departures, inside the scenario only. It may not change the profile or its shell,
accessibility, the motion roles and the intensity cap, or the numbered bans. A region opts in with
`data-scenario="<name>"` on its root, and its tokens compile only under that attribute. A new scenario,
token, variant or rule change is built first as a showcase page, shown to Kaleb in a browser in both themes
and at 375px, and approved there; a written description is not approval. Only then is it recorded here and
released. Until it is listed in `DESIGN.md` "Scenarios", a product must not adopt it. Text: `AGENTS.md`
"Scenarios and changing the system", `DESIGN.md` "Scenarios", `README.md` rule 9.

**Approved, the task tool (`data-scenario="task"`):** Route A ("Lists"): colored lists, the rounded-square
check, comfortable density, a ticked row that leaves at once, a 3 second undo window in which nothing is
sent, the owner's tasks first on Today with questions below, reply, snooze and reject behind one "More"
control, agents' questions on Dev items in their own block, and Dev in olive. Its departures from the
default rules, in order:

1. Touchable elements (rows, question cards, capture field, menus, toast) get `--task-radius: 6px`; panes
   and frame stay square.
2. A new color role family `--task-cat-*` for kinds of work; neither tones nor entities.
3. Category hue as a fill on a repeated control (the checked box) and as text (the list header).
4. Brass from the accent's family on the all-clear mark, which is not a control; no accent-filled control
   is added.
5. Counts in Geist with tabular figures instead of `--font-numeric` mono; codes keep mono.
6. A second-level rail inside the operations pane.
7. Reduced motion keeps one 120 ms opacity fade (`--task-fade-reduced`) instead of 0 ms.
8. A hold that is not motion becomes a token: `--task-undo-window: 3s`; `--task-hold` and `--task-leave`
   alias the `fast` and `standard` roles.
9. A task row is two controls (checkbox as Tab stop, mouse-only title button), not one `Pressable`.
10. A new primitive `TaskCheck`: rounded square, 20 px mark, ring in the list hue, check drawn as a stroke,
    hit area the row.
11. Comfortable density: 48 px rows, title at `--text-h3`.
12. Priority as its own channel: one hue, top level only, always with a glyph.

**Tokens:** `--task-cat-day` #0f7a6c (dark #4fc7b2), `--task-cat-business` #2e5fbf (#7fa6f0),
`--task-cat-ideas` #b03a86 (#e58ac4), `--task-cat-dev` #6a7414 (#b9c25a), `--task-priority-high` #c4321f
(#ff8a75), `--task-tick` #8a6230 (#dec5a6), `--task-cat-on` and `--task-tick-on` #ffffff (#1b1b1b),
`--task-overdue` the warning tone's foreground. Every mark is at least 3:1 on card, page and row hover in
both themes (lowest: olive 3.80 on light hover); a hue as text is at least 4.5:1 on card and page (lowest:
olive 4.52 on the light page). Watch item: olive against the success green of a Done cell is 1.12 in
luminance; they differ by hue.

**Not shipped:** Quiet mode, the circle box, "Stays a moment", compact density, the mock-only translate
delay, Route B (the planner).

**Approved:** by Kaleb on 2026-11-15, after visual review in the showcase.

### Derived in round 24, not asked

- `udesign-check`'s `raw-motion` passes `linear` in a declaration timed by `var(--task-undo-window)`: the
  toast's countdown bar draws a hold, and a countdown that eases misstates the time left (departure 8).
  Nothing else gets that pass.
- `--task-hit` aliases `--touch-target-min` rather than writing 44px, so it follows the touch floor.

## Round 25 - 2026-11-24 (the print scenario)

The PDF skills (client mockups, font comparisons, box labels) each drew their own chrome: the mockup typed
"UDesign" beside its own tile, which D-62 rules out, and hardcoded the presentation colours; the box label
borrowed the mockup's fonts and fell back to Helvetica. ECH-395 and ECH-396.

### D-66 · Print scenario and its kit · `APPROVED` Kaleb, 2026-11-24

**Question:** should client PDFs take their look from the system, through one kit every PDF skill vendors at
a release tag, and should the Python that draws the page live here?

**Approved:** a print scenario inside the presentation profile, for documents printed or sent as PDF. Its
values are `print/print.tokens.json`, resolved against `tokens/udesign.tokens.json`; its kit is `udprint`
(Python, PyMuPDF only) in `print/`, copied to `dist/print/udprint/` by the build. Kaleb, on where the code
lives: "yes for the python code thing".

Departures from the presentation profile, inside print only:

1. White paper (`color.white`), not the cream background.
2. Montserrat for all text, in four weights shipped with the kit; no Geist.
3. Light only: a printed page has one theme.
4. Lengths in points on a fixed page (Letter landscape and portrait); no breakpoints, no 375px view.
5. Approval on the reference sheet and a real document, not in both themes at 375px: the scenario has
   neither.

**Visible change to existing PDFs:** the header logo is the official file (D-62) at 20 pt, never typed. At
that height the name keeps the capital height the typed name had. Every colour is unchanged: each resolved
print colour equals the value the mockup hardcoded, and a test holds it.

**Tokens:** `print/print.tokens.json` (colours paper, ink, muted, hairline, field, field-deep, card, accent,
lockup-tile, lockup-bars, lockup-name; text roles title 24/900, heading 12/700, lead 10/500, strong 10/700,
body and body-muted 8.5/500, meta 8.5/600, tag 8.5/700, label 7.5/600, caption 7.5/500, fine 6.8/500,
fine-strong 6.8/700; radii field 8, card 7, tag 5, swatch 2.2; space gap 14, inset 8; logo height 20). It
stays out of `tokens/`, which Style Dictionary reads in full: print's `color.ink` would loop with the base one.

**Review:** before approval an independent agent that had not seen the work reviewed the pages, copy and code
twice for machine-generated tells and professionalism, at Kaleb's request ("pass it though a objective AI
checkere as i dont want them to have ai artifacts or ai slop, needs to be professional"). Its findings were
fixed or answered.

**Approved:** by Kaleb on 2026-11-24, after review of the reference sheet and the header before and after
("Then i Approuve").

---

## Round 26 - 2026-12-11 (wave 0, ground)

**Evidence:** the component workbench (ECH-527) measured every registry part and its static twin in
four quadrants, and `docs/research/2026-12-components/wave-0-plan.md` section 2 checked each reported
defect. Slice 1 of that plan changes nothing on screen in the shipped tokens except the static field's
invalid border (Δ-39, which applies D-44) and the hover on a table's header row (Δ-38). Slices 2 and 3
change what shows: the colour values and the two new tokens of D-67, and the state fixes Δ-42 to Δ-51.
Slice 4 takes the parts of the toolchain work that hold under React 18 and Tailwind 3 (Δ-52, Δ-53; the
move itself waits, Δ-58), and slice 5 the tests, item lists, spike and records (Δ-54 to Δ-57, D-68).
Built on the branch `feat/v4-waves` overnight, unreleased.

**Kaleb's answers, 2026-12-11, in the question dialog:** on the colour changes of slices 2 and 3 (W0-Q1),
"Yes, build all as proposed"; on the overnight build, "All of the waves". Questions W0-Q2 to W0-Q6 were not
put to him: the build takes the plan's recommendation for each, and he reviews them with the pages.

**Status:** every entry in this round is `PROPOSED`, pending Kaleb's approval of the built pages in the
browser. Until then they are open in the sense of `NEEDS-APPROVAL`: a later segment may not build on them
as settled, and nothing here is released.

**Approved, 2026-12-13:** Kaleb approved waves 0, 1 and 2 in the question dialog: "Approuve all", then,
asked which lists it covers, "Waves 0, 1 and 2". Every entry in this round is now `APPROVED`, as built
(`wave-0-approval.md`). Releasing v3.10.0 still waits for his separate go.

### Derived in round 26, not asked

- **Δ-30 · Every registry part names itself with `data-slot`.** `APPROVED` (W0-01). `data-slot="<item>-<part>"`
  on every part that renders an element, after shadcn's convention, written before `{...props}` so a caller
  can set its own. It extends the slots the branch had already put on AppShell, Table, Card, Button, Badge
  and Input. Parts that render no element get none (`Dialog`, `DialogPortal`, `Sheet`, `SheetPortal`,
  `Select`, `Tooltip`, `TooltipProvider`). A part that renders another item keeps that item's slot:
  IconButton is `button`, StatusBadge and RollingConsistencyChip are `badge`, MetricCard is `card` and adds
  `data-tone`. To carry a slot, `DialogTrigger`, `DialogClose`, `SheetTrigger`, `SheetClose`, `Tabs`,
  `TooltipTrigger`, `SelectGroup` and `SelectValue` became thin wrappers that forward their ref; they still
  render what Radix renders. With `asChild`, the trigger's slot replaces the child's, as in shadcn. Held by
  `scripts/test-registry.mjs`: a file with no entry, a slot the map does not list and an exported part with
  no slot all fail.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-31 · The 25 token hooks change nothing by default.** `APPROVED` (W0-Q4, by the plan's recommendation;
  W0-06). The 23 hooks already on the branch, and two new ones: `--field-padding-y` (0.5rem, the block
  padding of Input, Textarea, SelectTrigger, NativeSelect and `ud-input`, so a shorter field keeps its value
  whole) and `--table-head-height` (`var(--row-height)`, read by TableHead and `ud-table th`). Each reader
  writes the old value as its fallback. Compared on all 36 workbench pages, four quadrants each, with the
  hooks set and with them unset on every part and twin: no part or twin moved a pixel. (The v3.9.0 token
  file could not be used as the left side: the workbench's own labels read `--text-sm` and `--text-xs`,
  which v3.9.0 lacks.) A hook whose default is another variable resolves where it is declared, so a region
  that sets its own `--row-height` sets `--table-head-height` too if its header should follow.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-32 · Every focus ring reads `--focus-ring-width` and `--focus-ring-offset`.** `APPROVED` (W0-02). The
  hooks were published with no reader, so under proposal A the React button drew a 1px gap and `ud-btn` a
  2px one. Defaults are today's 2px and 2px. A ring drawn inside its control (the fields, TaskCheck,
  `ud-table-scroll`, the gallery's corner button) reads the width only, as DESIGN.md "Interaction
  states" draws a field's ring inside its border. The close buttons of Dialog and Sheet keep their ring
  and read its width.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-33 · `--border-width` draws surface hairlines, never a control's boundary.** `APPROVED` (W0-03). Card,
  Alert, Dialog and Sheet edges and the Table's lines read it, React and static (`ud-card`, `ud-table`). A
  field, checkbox, choice or switch keeps a literal 1px: a boundary that identifies a control holds 3:1
  (DESIGN.md "Contrast and accessibility") and no token may remove it. Held by `scripts/test-registry.mjs`
  and `tests/component-css.test.mjs`.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-34 · A one-line badge reads `--text-xs-leading`.** `APPROVED` (W0-04). Badge and `ud-badge` at one
  line: the badge stays 24px tall in every quadrant (its `min-h-6` holds it), measured in Chromium. The
  wrapped form keeps `leading-tight`: the hook would add about 1px a line, a visible change left for a
  decision in slice 2.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-35 · Every hook has a reader, or is named as a screen hook.** `APPROVED` (W0-05).
  `--nav-item-height`, `--content-max` and `--peek-width` are read by the operations screens only; each is
  listed with the wave that adds its part (NavItem in wave 1, the record page and Peek in wave 4). Any other
  hook with no reader in the registry or `css/components.css` fails `scripts/test-registry.mjs`.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-36 · Overlay contents take a `container`.** `APPROVED` (W0-07). `DialogContent`, `SheetContent`,
  `TooltipContent` and `SelectContent` take `container?: HTMLElement | null` and draw into it in place of
  `<body>`; the dialog's and the sheet's overlay go with it. Additive: without it nothing changes.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-37 · Avatar forwards its ref.** `APPROVED` (W0-08). DESIGN.md "Registry components must" asks every
  part to forward its ref; the ref reaches the span. A name with no letter still renders nothing (v3.7.1).
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-38 · A table row lights on hover in the body only.** `APPROVED` (W0-10). The header row took the hover
  fill, and the header's muted text on it measured 4.15:1 in operations light, under 4.5:1 (DESIGN.md
  "Contrast and accessibility"). `ud-table` already scoped hover to `tbody`. The plan's `[tbody>&]:hover`
  sorted after the selected fill in Tailwind 3 and would have replaced it under the pointer, so the rule
  also skips a selected row: `[tbody>&:not([data-state=selected])]:hover`. A selected row keeps its fill.
  The six known axe lines of the workbench's table page are gone.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-39 · `ud-input` shows when it is invalid.** `APPROVED` (W0-12). D-44 says every field shows when it is
  invalid; the static twin kept its empty border (`#d6cdb9`) where Input draws the danger colour.
  `.ud-input[aria-invalid="true"]` now takes `--tone-danger-foreground`, equal to Input's in all four
  quadrants. Visible on the workbench input and textarea pages.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-40 · A text field answers a press with its focus ring.** `APPROVED` (W0-13). Ban 16 asks every
  interactive element for a pressed state. On pointer down, before the button comes back up, Chromium
  matches `:focus-visible` on a text field and Input, Textarea and `ud-input` draw their 2px inset ring.
  That ring is the field's press; no `:active` style is added. Held by `tests/e2e/workbench-hooks.spec.ts`.
  The sentence for DESIGN.md "Interaction states" is shown with slice 2.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-41 · The table's lines are the border role.** `APPROVED` (branch work, unreleased since v3.9.0). A bare
  `border-b` took Tailwind 3's cool grey in a consumer, which ban 10 rules out; the header, row and footer
  lines now name `--border`.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

- **Δ-42 · Checkbox: a 3:1 box, and a dash for "some".** `APPROVED` (W0-16, W0-Q2 by the plan's
  recommendation). The empty box drew `--border`, 1.15 to 2.18:1 against the page; it now draws
  `--border-strong`, 3:1 or more with D-67's values. An indeterminate box drew the check on an empty box,
  1.04 to 1.10:1 in dark and the same glyph as checked in light; it now fills like checked and draws lucide's
  `Minus`, ink on the accent (7.05:1 light, 10.37:1 dark), and presses like checked. A checked box keeps the
  accent in wave 0 (W0-Q3, by the plan's recommendation); the ink fill is shown beside it in wave 1, when
  selection columns arrive.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-43 · The slider's parts at 3:1.** `APPROVED` (W0-18). Track `--border` (was `--interactive-disabled`,
  1.03 to 1.23:1), range `--interactive-selected-border` (was `--primary`, 2.09 and 2.44:1 in light), the
  thumb's ring `--muted-foreground` (was `--border`), as the Switch's track. Measured: the range on its track
  is 3.08:1 in presentation light and 6.15:1 or more in dark, 3.53:1 or more on every surface, and the thumb's
  ring on the track 3.52:1 or more. Gap: in operations light the track is `--border` `#d6cdb9`, so the range on
  it is 2.61:1 until v4.0.0 lightens `--border` (3.08:1 under proposal A). `tests/contrast.test.mjs` and
  `tests/e2e/workbench-boundaries.spec.ts` list it.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-44 · A selected tab and a chosen choice show their press.** `APPROVED` (W0-19). The selected fill
  outranked `active:bg-[var(--interactive-pressed)]`, so only the 0.97 scale moved, and that is 1 under
  reduced motion (ban 16, AGENTS.md rule 2). `[&[data-state=active]:active]` on TabsTrigger and
  `[&[aria-checked=true]:active]` on a ChoiceGroup button and row take `--interactive-pressed`. The
  selected text on it is 12.84:1 in presentation light and 11.23:1 in dark.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-45 · A checked or on control that is disabled takes the disabled roles.** `APPROVED` (W0-20). DESIGN.md
  "Interaction states": "Disabled controls use the disabled surface and foreground roles". A disabled checked
  Checkbox and Switch kept the accent and TaskCheck its hue; they now take `--interactive-disabled` and
  `--interactive-disabled-foreground` (TaskCheck's check too). The check, the dash and the Switch thumb's
  place still say the state. ChoiceGroup keeps its chosen look on purpose (D-49).
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-46 · Disabled without opacity: Tabs, SelectItem, FieldLabel.** `APPROVED` (W0-21). "Opacity alone is
  not a complete disabled treatment." A disabled tab (opacity 0.5) and select item (0.5) take
  `--interactive-disabled-foreground`, and a disabled active tab the disabled fill. FieldLabel's
  `peer-disabled:opacity-60` never matched (the label comes first and Input has no `peer` class); `Field` is
  now `group/field`, and the label takes the disabled colour and cursor when the field holds a disabled
  control (`group-has-[:disabled]/field`, Tailwind 3.4 and 4). No static rule: no static page in `examples/`
  writes a label and a field, so `ud-label` beside a disabled `ud-input` waits for one.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-47 · A selected table row draws a bar at its start.** `APPROVED` (W0-22). "Selected state needs more than
  a subtle color shift": the selected fill is 1.02:1 on the page in presentation light. The first cell of a
  selected row draws a 2px inset `--interactive-selected-border` bar (3.46:1 on the selected fill in light,
  7.89:1 in dark); a box-shadow moves no layout. Hover already skips a selected row (Δ-38), so the plan's
  `data-[state=selected]:hover` was not needed. `ud-table tbody tr[data-state="selected"]` takes the fill,
  keeps it under the pointer and draws the same bar.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-48 · Disabled ghost and link buttons draw no box.** `APPROVED` (W0-23). The base disabled fill put a
  `#efe9dd` box on two variants that have no surface at rest, so a disabled link read as another control.
  They add `disabled:bg-transparent` and keep the disabled text colour; `ud-btn-ghost` the same.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-49 · The link button's height follows its size.** `APPROVED` (W0-24, D-33). The link variant's own
  `h-auto min-h-[var(--touch-target-min)] px-1` kept a compact link at 44px on a desk, where every other
  compact button is 36px, and its `px-1` never applied. It is gone: the size sets height, touch minimum and
  padding, so a compact link is 36px on a fine pointer from md and 44px on touch (ban 20).
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-50 · `ud-input` text matches Input.** `APPROVED` (W0-25). It inherited 16px at every width; Input is
  16px below 768px, so iOS does not zoom (D-43), and `--text-sm` from 768px. UDesign Pages' forms get 14px
  text on a desk.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-51 · `ud-btn-icon`, the static icon button.** `APPROVED` (W0-26, ban 20). A `ud-btn` holding only an
  icon had a minimum height and no minimum width: 42px wide at 375 under the pick. `.ud-btn-icon` is
  `inline-size: var(--touch-target-min); padding-inline: 0`, the twin of `Button size="icon"`, a 44px square.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

- **Δ-52 · A static hover applies only where the pointer can hover.** `APPROVED` (W0-32). Every `:hover`
  rule in `css/components.css` sits inside `@media (hover: hover)`: the button variants, `ud-pressable`, a
  `ud-table` body row, the contact footer's links and the gallery's controls (a skin the React `Gallery`
  shares). Tailwind 4 writes React's `hover:` classes inside the same media, so in a product the twins
  agree on a touch screen: a tap leaves no hover fill behind. Nothing changes on a desk with a mouse: the
  32 workbench baselines pass unchanged. The showcase still compiles React with Tailwind 3, whose `hover:`
  has no media, so on a touch phone a React cell shows its hover where the static cell shows rest
  (measured at 375 with touch emulated) until the showcase moves to Tailwind 4 (Δ-58). Held by
  `tests/component-css.test.mjs`.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-53 · The registry compiles the same under Tailwind 3 and Tailwind 4.** `APPROVED` (W0-30's audit, the
  source fixes v3.x takes). The products compile this source with Tailwind 4, this repository with
  Tailwind 3. Every class in the registry and the examples was compiled with both (Tailwind 4.1.13, read
  from GlobalVision's install): of the 574 that Tailwind 3 compiles, Tailwind 4 drops none.
  - `outline-none`, 8 uses (Input, Textarea, NativeSelect, SelectTrigger, SelectItem, the Dialog and
    Sheet close buttons, the Slider thumb), is `[outline:2px_solid_transparent]`, which is what Tailwind
    3's `outline-none` writes. Tailwind 4's `outline-none` writes `outline-style: none` and sets
    `--tw-outline-style` to none on the element. So in a product the Slider thumb drew no focus outline
    at all (measured in Chromium on Tailwind 4's output: `none`, now `solid 2px`), and in forced colours
    the fields and the close buttons drew no focus indicator (now a 2px outline in the system colour).
    Here the transparent outline sits at offset 0 instead of 2px and shows nowhere; the 32 workbench
    baselines pass unchanged.
  - A bare `border` is Tailwind 3's grey and Tailwind 4's `currentColor`. Every border width in the
    registry names its colour on the same element, or takes it from a map applied to the same element
    (Alert's tones, Badge's tones, SheetContent's base), and every entry of those maps names one. One
    example Card now names `--border` beside its `border-b`, the colour it already drew.
  - No bare `ring` is left: W0-02 gave each focus ring its width and colour. No bare `rounded` in the
    registry (the plan's count of one was the word in a comment); `examples/task-tool-today.tsx` had one,
    now `rounded-[var(--radius)]`.
  - The 12 stacked variants give the same selector under both, but one: TaskCheck's hover preview
    (`group-hover:group-data-[state=unchecked]:`), which Tailwind 4 reads as two tests on any `group`
    above it and Tailwind 3 as one; the same element unless a TaskCheck sits inside another `group`.
    `hover:` sits inside `@media (hover: hover)` under Tailwind 4 (Δ-52), and `scale-*` compiles to
    `scale` (D-38 already covers it).

  Held by `scripts/test-registry.mjs` over every registry file and every example: a border width with no
  colour, `outline-none`, and a bare `ring` or `rounded` fail.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-54 · Browser tests for the task, print and operations pages.** `APPROVED` (W0-33).
  `tests/e2e/pages.spec.ts` opens `task`, `print`, `ops-queue`, `ops-record`, `ops-table` and `ops-floor`
  alone (`embed=1`) at 1440 and 375 in all four quadrants (print in light only, and again with the print
  media emulated), one test each: axe, no sideways scroll, every control 44px or more at 375, and a
  full-page baseline (46 images). It found three defects, all in the showcase pages and none in a
  registry part, and lists them so that a new one fails: on the task page 11 controls at 375 are 32px or
  36px tall, from the page's own stylesheet (the scope switch, the two summary buttons under the date,
  the answers on question cards), against ban 20; the task page's top heading is an h2 (axe
  `page-has-heading-one`); the print page has no `<main>` when opened alone, since in the preview tool it
  sits in the tool's own. A link inside a line of text is exempt from the target check, as WCAG 2.5.8
  exempts it.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-55 · README and DESIGN.md name every item.** `APPROVED` (W0-34). README's install section names
  `lockup` (in `core`) and `avatar`, `task-check`, `progress-ring`, `rolling-consistency-chip` and
  `moment` (installed by name), one line each. DESIGN.md "Components" gains "Every other item": the 25
  items with no entry of their own, in 21 lines, each saying what the item is for, from its
  `registry.json` description. No new rule. `scripts/test-registry.mjs` fails when README misses a
  registry item or DESIGN.md "Components" misses a component.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-56 · The Base UI spike passes, under four conditions.** `APPROVED` (W0-35; the evidence for wave 2's
  base, roadmap Q1 (b)). Full result: `docs/research/2026-12-components/base-ui-spike.md`. A Base UI Menu
  and Combobox (`@base-ui/react` 1.9.0) opened inside the registry's Radix `Dialog` and `Sheet` pass the
  plan's checks 1 to 7 in Chromium and Firefox (1280 with a mouse, 375 with touch) and in WebKit at 1280,
  with Radix unpatched, when every new overlay:
  1. portals into the open dialog or sheet it sits in, which its wrapper finds itself;
  2. positions `fixed`;
  3. guards Escape in the capture phase, so one Escape closes the popup and not the dialog;
  4. and `DialogContent` is centred with `inset-0 m-auto h-fit` in place of its translate, which clips
     a popup portalled into it.

  Condition 4 changes a shipped component: it is built and shown to Kaleb in wave 2 before it is
  recorded. Base UI's default, a popup on `<body>`, fails checks 1 to 4 in every engine. Not settled: in
  WebKit at 375 with touch, a tap on a combobox option does not select it, with or without a dialog on
  the page; an iPhone check comes before wave 2 ships a combobox. Menu, Combobox and Popover add 73.7 KB
  gzip to today's Radix set. Base UI's scroll lock sets no custom property, so D-45's registration does
  not cover it: with classic scrollbars a modal menu costs two full-page style passes, and wave 2 picks
  `html { scrollbar-gutter: stable }` or non-modal menus, each a decision for Kaleb. One class list
  serves both bases under Tailwind 3 and 4 when written `data-[state=open]:x data-[open]:x`. The spike
  ran outside the repository; section 14 of the result says how to rebuild it.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-57 · The browser tests run against a build of the showcase.** `APPROVED` (repository tooling, in
  support of wave 0; nothing installed changes). The dev server compiled each module on first request
  and pushed a hot update into every open page when a file was saved during a run, and one random test
  per run failed its 30s wait. `scripts/e2e-server.mjs` builds the showcase once (React's development
  build, not minified) and serves it with `vite preview`; `dist/`, `history/` and `proposals/` are
  copied when the run starts. `npm run dev:test` is now `npm run serve:e2e`, and `E2E_PORT` moves the
  server off 4173. `npm run dev` is unchanged.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-58 · React 18 and Tailwind 3 stay supported through v3.x.** `APPROVED` (W0-Q6, by the plan's
  recommendation; not put to Kaleb). README "Compatibility target" keeps its promise until v4.0.0, a
  breaking release already, drops it. So W0-29 (React 19), W0-30's move of the showcase to Tailwind 4 and
  W0-31 (shadcn CLI 4) wait for v4.0.0; v3.x takes only what holds under both, Δ-52 and Δ-53. Until then
  the showcase and the tests run Tailwind 3 and React 18 while the products run Tailwind 4 and React 19,
  and `scripts/test-registry.mjs` holds the source to what compiles the same under both. Dropping the
  promise in v4.0.0 needs Kaleb's answer.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

The next derived ID is Δ-59.

**Held for a decision, not built in wave 0:**

- W0-09, `StatusBadge` on `Spinner`: the Spinner's ring is 2px where StatusBadge draws 1px, a visible
  change.
- W0-11, the Button's default size setting its own text size: operations `--text-body` is 0.875rem
  while a button inherits 16px today, so the operations buttons would shrink.
- W0-04's wrapped badge: `--text-xs-leading` would add about 1px a line.
- The React Table's scroll region draws no focus ring, where `ud-table-scroll` draws one (W0-02 lists
  it); adding one is a look change.
- W0-21's static label rule: no static page in `examples/` writes a label beside a `ud-input` yet.
- The plan's `proposals/wave-0-fixes/` overlay: the fixes went into the code, so before and after come
  from screenshots and the Tokens picker (v3.9.0 against the worktree).

### D-67 · Contrast colours, and a pressed role for each solid button · `APPROVED` Kaleb, 2026-12-13 · amends D-37

Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

**Question (W0-Q1, wave 0 plan section 7):** (a) three steps on the accent button, with a new pressed
token, and a darker destructive press, with a new token; (b) presentation secondary text from `#706759`
to `#685f52`, the value proposal A uses; (c) control boundaries and every field border at 3:1, `#8a8172`
in light and `#786c5a` in dark.

**Kaleb's answer, 2026-12-11, in the question dialog:** "Yes, build all as proposed". This records that
answer; it becomes `APPROVED` only when he approves the built pages in the browser, both themes and 375px.

**What changes (W0-14, W0-15, W0-17, W0-27, W0-28):**

- **The accent button.** Ink on `--primary-hover` `#9e7545` was 4.17:1, and the press, `--primary-hover` at
  opacity 0.9, 3.70:1. Light `--primary-hover` is `#b38a58` (5.49:1), and the new `--primary-pressed` is
  `#a67d4d` light (4.64:1) and `#c4a275` dark (7.19:1); dark hover keeps `#d2b289`. Each step is 1.18:1 or
  more from the one before, so pressed never equals hover under reduced motion. React and `ud-btn-primary`
  press to `--primary-pressed` with no opacity. D-37 holds: `--ud-accent-deep` stays the light focus ring and
  the selected border; it is no longer the hover. The Checkbox and Switch presses, which read
  `--primary-hover` and hold no text, follow it.
- **The destructive button.** Its press faded to opacity 0.8, 4.10 to 4.12:1 under white in light. The new
  `--destructive-pressed` is `#9d342a` light (7.10:1) and `#8e3830` dark (7.61:1); the press darkens to it at
  full opacity. Hover keeps opacity 0.9 (4.93 to 4.98:1).
- **Secondary text.** Presentation light `--muted-foreground` is `#685f52`: 4.68:1 on `--interactive-pressed`,
  5.19:1 on hover, 5.36:1 on the page. An inactive tab also takes `--foreground` when pressed, in every
  profile. Operations light keeps `#706759` (4.15:1 on hover, 3.52:1 on pressed) until v4.0.0 lightens its
  ladder; `tests/contrast.test.mjs` lists both pairs so they cannot pass unseen. Client PDFs read this role
  (D-66), so their secondary text darkens the same way.
- **Boundaries.** Presentation `--border-strong` (ChoiceGroup, the Checkbox box, the gallery's hover borders)
  and `--input` in presentation and operations light take `#8a8172` light (`--ud-muted`: 3.28:1 on the
  page, 3.84:1 on a card) and `#786c5a` dark (3.55:1 and 3.23:1), as operations' `--border-strong` already
  was. Every field in every product gets a visibly darker outline. Gap: on presentation dark's `--muted`
  (`#2b2722`) `#786c5a` is 2.89:1; `#7c705e` would clear it (3.06:1). Listed in the tests; a new value is a
  new answer from Kaleb.

**Not changed:** operations light `--interactive-hover` and `--interactive-pressed` (v4.0.0), proposal A's own
`--input` (its overlay pins `#d6cdb9` in operations light, so under A that quadrant keeps the old field
border until A's owner moves it).

**Client PDFs, asked again on 2026-12-12 (wave 1 approval page, Q4):** should the print kit's secondary
grey go back to `#706759` (A, which would make the kit keep its own grey and change D-66) or keep
`#685f52` (B)? Kaleb: "Take all three (Recommended)", which takes B. Verified in the tree: the kit's
`muted` follows presentation's `--muted-foreground`, `#685f52` (`print/tests/test_udprint.py`), 6.27:1 on
the white page and 5.25:1 on the tinted decoration card. Nothing changes. Still `PROPOSED` until he
approves the built pages.

### D-68 · A labelled specimen grid in the preview tool may show the accent many times · `APPROVED` Kaleb, 2026-12-13

Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

**Question (roadmap Q5, wave 0 plan W0-Q5):** in the preview tool, may a labelled specimen grid show the
accent button many times?

**Not put to Kaleb.** The overnight build takes the plan's recommendation, (a), and he answers with the
pages. There is no answer of his to quote yet.

**Proposed: (a), yes.** A specimen grid in the preview tool is outside AGENTS.md rule 5's count: a matrix
whose rows and columns name what each cell shows (the workbench's `?component=` pages and their
quadrants), so one control can be judged in every state, size, profile and theme side by side. The Button
matrix shows the accent fill in 108 cells per quadrant; split into a frame of its own, as (b) asks, the
accent could no longer be compared with the other variants beside it. Everything else still spends one
accent: built examples, the do and don't panels, the pages of the preview tool that stand for a screen,
and every product screen.

**Scope:** documentation surfaces only, as rule 6 lets a review or documentation surface switch profile.
It is not a scenario and changes no budget anywhere a product runs. When Kaleb approves it, DESIGN.md
"Emphasis and hierarchy" gains one line saying so.

## Round 27 - 2026-12-12 (wave 1, the look)

**Evidence:** wave 1 of `docs/research/2026-12-components/roadmap.md` section 5 (ECH-527, v4.0.0), built
on the branch `feat/v4-waves` overnight on top of wave 0 (round 26), unreleased. Its toolchain part is
`wave-0-plan.md` section 5 (W0-29 to W0-31), which round 26 held for v4.0.0 (Δ-58).

**Kaleb's answers, 2026-12-11, in the question dialog:** quoted in the entries they belong to: D-69 (the
operations archetype), D-70 (row lines and density), D-71 (cards) and D-72 (badges). On the library
(roadmap Q1) he chose "Look first, then Base UI (Recommended)", so wave 1 stays on Radix. On rows that
hold controls (Q2) "Title opens, controls work (Recommended)" and on undo (Q3) "Apply now, 8s Annuler
toast (Recommended)": later waves, recorded there. W0-Q6 was not put to him: the build takes the plan's
recommendation, and he reviews it with the pages. The plan this round builds:
`docs/research/2026-12-components/wave-1-plan.md`. "Lead's reading" marks where the workflow lead read
an answer, a default stated as such; "planner's reading" marks the plan's own.

**Kaleb's answers, 2026-12-12, on the four questions of `wave-1-approval.md` section 3** (each in the
question dialog, the options in `_review/ech527/questions/README.md`, outside this repository): D-11
"B. Amend (Recommended)" (D-11's amendment, Δ-106); the dark field border, the dark steps' second part
and the PDF grey together, "Take all three (Recommended)" (Δ-63, Δ-62, D-67); the dark steps "B. One
colour per step (Recommended)" (Δ-61). After browsing the job queue he also answered the labels question
(`_review/ech527/questions/labels/README.md`) with "E. Show less (Recommended)" (D-75). Applied to
v4.0.0 in this round.

**Kaleb's remaining answers, 2026-12-12, recorded 2026-12-13** (in the question dialog, as the workflow
lead relayed them): on the floor density "Yep remove floor" (D-70 amended, Δ-142); on Shop Floor
"operations keep regular density but its for mobile so take that in context" (Δ-143); on who owns
GlobalVision's theme "New Appearance setting (Recommended)" (Δ-144); on phone pagination "Previous,
Page 5 of 12, Next (Recommended)" (D-74 amended, Δ-145); on the metric trend "Arrow plus hidden word
(Recommended)" (D-71 amended, Δ-146). Applied to v4.0.0 in this round, in "Derived from the remaining
2026-12-12 answers" below. Each amendment is added under the entry it changes; the text it amends stays
as it was proposed.

**Status:** every entry in this round is `PROPOSED`, pending Kaleb's approval of the built pages in the
browser, both themes and 375px. Nothing here is released.

**Approved, 2026-12-13:** Kaleb approved waves 0, 1 and 2 in the question dialog: "Approuve all", then,
asked which lists it covers, "Waves 0, 1 and 2". Every entry in this round is now `APPROVED`, as built
(`wave-1-approval.md`), with the amendments of his 2026-12-12 answers (D-11's, Δ-106, Δ-142 to Δ-146).
Releasing v4.0.0 still waits for his separate go, after v3.10.0.

### Derived in round 27, not asked

- **Δ-59 · v4.0.0 builds on React 19, Tailwind 4 and shadcn CLI 4.** `APPROVED` (W0-29, W0-30, W0-31;
  W0-Q6 by the plan's recommendation, not put to Kaleb). Δ-58 said dropping the React 18 and Tailwind 3
  promise in v4.0.0 needs his answer: this entry builds it, and it stands only if he approves it with the
  pages. README "Compatibility target" now lists React 19, Tailwind CSS 4.x and shadcn CLI 4.
  - **Versions.** react and react-dom 19.3, their types 19.3, lucide-react 1.91 (React 19 in its peers;
    was 0.435), tailwindcss, `@tailwindcss/vite` and `@tailwindcss/node` 4.3, shadcn 4.24, and clsx 2
    and tailwind-merge 3 for the tests' `cn`. `tailwind.config.js`, `postcss.config.js` and autoprefixer
    are gone; postcss stays only as a dependency of Vite and shadcn.
  - **The showcase's Tailwind config** moved into `showcase/src/index.css`: `@import "tailwindcss"
    source(none)`, the same four `@source` globs, and `@theme inline reference` for the semantic colours,
    the two font stacks, the radius names and the shadows. Inline, so a utility writes the role and reads
    it where the element sits, in a nested profile or theme; reference, so Tailwind declares none of
    these names on `:root`. Bare `rounded` stays `--radius`, as the plan says. The spacing aliases are
    gone: `--space-1` to `--space-8` equal Tailwind's own steps and no profile changes them. Tailwind's
    `text-sm` and `text-xs` read `--text-sm` and `--text-xs`, which are also token hooks, so they follow
    a profile that sets them, as in a product. The jsdom tests compile with `@tailwindcss/node`
    (`tests/components/tailwind.ts`).
  - **The tests' `cn` is a product's** (`registry/test-support/utils.ts`): clsx and tailwind-merge, the
    `lib/utils.ts` shadcn writes into every application, in place of a plain join. Under Tailwind 4 the
    order of the stylesheet no longer settles two utilities for one property as Tailwind 3's did, so the
    plain join drew some overrides wrongly where a product draws them right.
  - **Differences found, and what each got:**
    1. A `group-` or `peer-` variant sits inside `:where()`, one class lighter than in Tailwind 3, so it
       ties with a `data-` or state variant and loses by order: a disabled, checked Switch thumb kept its
       checked fill. Fixed with `[.group:disabled_&]:`. `scripts/test-registry.mjs` fails on a group or
       peer variant that ties with a state variant for the same utility.
    2. An arbitrary property (`[font-size:…]`) sorts with the utilities by property and loses a tie by
       name; Tailwind 3 wrote it last, so it won. The operations pages passed such overrides to registry
       parts, and they stopped applying: taller table rows, the group-by select squeezed to 50px, the
       sort buttons' colour, the floor's card title and badge sizes. The pages now pass the utility.
       `scripts/test-registry.mjs` fails on an arbitrary property that meets a utility for the same
       property in one class string, and README tells a product to override with the utility.
    3. Overrides in the pages that the plain join dropped now apply, as they do in a product: the lockup
       in the operations shells is 24px (`h-6`; it drew 32px), the record page's tab panel has no top
       margin (`mt-0`; 8px), and the production table's group-by select is 11rem (`w-44`; 10rem).
    4. lucide-react 1.x redraws a few icons by a pixel or two (Cog, Star, Factory, Search, ChevronDown,
       Menu, Paperclip, the queue's nav icons).
    5. As the products already have them: a `hover:` applies only where the pointer can hover, a button
       takes the default cursor, a bare border is currentColor and the placeholder colour changes. Wave 0
       took the registry's side of these (Δ-52, Δ-53); the audit found no new bare border or ring.
  - **shadcn CLI 4.** `npm run build:registry` writes the same items; only the key order changes (`type`
    moves last). Compared field by field with the CLI 3 output, no content changed except the Switch
    fix. `scripts/test-registry-install.mjs` runs its clean install with CLI 4 into a React 19 and
    Tailwind 4 fixture only, and checks the installed majors, Tailwind 4 as the CLI detects it, and that
    every Radix and lucide dependency lists React 19 in its peers. CLI 4 reads the registries index as an
    array and asks for the style's `utils` before an item's own parts; the stand-in directory serves both.
  - **React 19 types.** `useRef` takes an argument and a ref object's `current` may be null: six showcase
    hooks and `examples/task-tool-today.tsx` say so.
  - **Kept for a later wave:** `forwardRef` in every registry part. React 19 accepts it; dropping it is a
    change to every item.
  - **Baselines regenerated:** 20 page baselines (ops-queue, ops-record, ops-table and ops-floor at 1440,
    ops-record at 375, all four quadrants) for items 3 and 4, and the Alert and StatusBadge matrices,
    with and without proposal A, for item 4.

  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-60 · Corners by role, and the two header rows.** `APPROVED` (wave 1 plan 2.1 and 2.2; W1-01). A's
  README table reads 4/6/10 and roadmap 2.1 left "controls at 4" open, but A's own stylesheet, its
  departures ("Controls are 6px, not 4") and specs 2, 8 and 15 give controls 6. So in operations
  `--radius` (6px) is for controls, nav items, filled rows, fields and task rows; `--radius-sm` (4px)
  for small marks (the checkbox box, the badge tag, the counter, keycaps); `--radius-lg` (10px) for
  cards, the work panel, alerts, menus and dialogs. A's README says 36 for a group heading; its
  stylesheet, roadmap 2.1 and spec 3 say a row header in the body stays a 44px row. Three sources
  against one: the column header row is `--table-head-height` (36 on a mouse), a group heading is a
  body row at `--row-height`.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-61 · Operations dark: one distinct step each.** `APPROVED` (wave 1 plan 2.3; W1-02). Built as A
  had it, dark `--muted`, `--canvas-hover`, `--panel-hover` and `--surface-raised` were all #211e1a, its
  pressed #25211c sat 1.027:1 above that hover (under the 1.03 floor), a dialog's close button showed no
  hover, and the well #12100e was 1.00:1 against a card in the panel. Built instead: `--surface-raised`
  #191714 (the panel; `--shadow-3`'s 1px #2b2722 rim separates a dialog), `--muted` #211e1a (1.08:1 on the
  panel, 1.15 on the canvas), `--canvas-hover` and `--panel-hover` #25221c (1.13 on the panel, 1.20 on
  the canvas, 1.13 on a raised surface), `--canvas-pressed` and `--panel-pressed` #292423 (1.04 on hover),
  `--surface-sunken` #0c0b0a (1.03 on a card in the panel). **Amended by Δ-287 (v5.2.0, `PROPOSED`):**
  the muted fill, the hover and the pressed step above are v5.2.0's; built here they were #1e1b18 (1.04
  on the panel, 1.11 on the canvas), #221f1b (1.09, 1.16) and #27231f (1.05 on hover). Body text holds 13.83:1 or more on them,
  quiet text 8.06. The cost then: a dark muted fill (Tabs list, Skeleton, table footer) sat 1.04:1 off
  the panel, where it was 1.08; Δ-287 brings it back to 1.08. Light keeps A's values (muted and panel hover both #f4f1ea): a control on a
  muted fill reads the canvas ladder, as a card in the panel does (A rule 4), which the components take
  in later slices. **Asked, 2026-12-12:** Kaleb chose "B. One colour per step (Recommended)", these
  values. Verified in the tree (`tokens/functional.tokens.json`); `tests/contrast.test.mjs` now also
  holds every hover, press and the well 1.03:1 or more off what they sit on, in all four quadrants, so
  no step is 1.00:1 again (a tab's hover in the Tabs list 1.04, the dialog's close button 1.09).
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-62 · Presentation dark pressed #3e382f.** `APPROVED` (wave 1 plan 2.4; W1-03). Wave 0's #38322a was
  1.04:1 from selected #382f25. #3e382f is 1.13 from selected, 1.18 from hover, 1.28 from secondary;
  body text on it 10.28:1, quiet text 5.99, the focus ring 6.98, danger 5.84. Presentation light and
  operations already sat 1.12 or more apart. **Asked, 2026-12-12:** "Take all three (Recommended)"
  takes #3e382f. Already in the tree; nothing changes.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-63 · Dark field and control borders one step lighter, #7c705e.** `APPROVED`, asked (wave 1 plan
  2.6; W1-04). #786c5a, which Kaleb approved in wave 0 (D-67 (c)), is 2.89:1 on presentation dark's
  `--muted` and on operations dark's `--secondary` (both #2b2722). #7c705e reaches 3.06 on both and 3.39
  or more on every other dark surface a field sits on; it keeps his intent, is 4 units brighter, and
  reverts in one token. Dark `--input` and `--border-strong`, both profiles. `KNOWN_BOUNDARY_GAPS` in
  `tests/contrast.test.mjs` is empty. One figure the plan did not list: in presentation dark a field on
  the hover step (#322d26) is 2.82:1; presentation has no surface that hovers under a field, so the test
  holds the canvas hover only in operations. The question for the approval page: "Dark field borders one
  step lighter, #786c5a to #7c705e, so a field on a muted fill reaches 3:1?" **Asked, 2026-12-12:**
  "Take all three (Recommended)" takes #7c705e, both dark profiles; already in the tree. One gap it
  leaves, now recorded: a checkbox or a field in a selected row sits on the selected fill #382f25, where
  #7c705e is 2.71:1 (light's #8a8172 is 3.22 on its selected fill). `KNOWN_BOUNDARY_GAPS` lists the pair
  for both dark profiles, so it stays visible and fails if it starts to pass unseen. #847764 would reach
  3.00:1: an open question for Kaleb, not taken.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-64 · Pointer and density come from a token group; cell padding follows the row.** `APPROVED` (wave 1
  plan 3.2 and 2.10; W1-06). `tokens/conditions.tokens.json` holds one group per condition (a mouse from
  md, compact, the floor, the floor on touch), each with its media query and density in
  `$extensions["com.udesign.condition"]`; `scripts/build.mjs` emits each as its own block after the
  operations blocks, in both stylesheets, so `tests/token-contract.test.mjs` reads them. Selectors:
  `:root[data-design="operations"]` and `.design-operations`, with `[data-density="X"]` on the root or on
  a descendant (documentation surfaces). `--cell-padding-y` is `max(0px, (var(--row-height) -
  var(--control-height)) / 2)`: 6px by default, 2 compact, 8 on the floor, 0 on touch, 4 on the floor on
  touch (ban 33 allows the 2 and 6 half steps). The header row is `max(36px, var(--control-height))`: 36
  on a mouse, 44 on touch, 40 on the floor, 52 on the floor on touch, so a sort button always fits.
  The floor's 40px controls are a mouse's from md: plan 3.2's table gives 40 with no width, but its note
  keeps 44 below 768px for a fine pointer and ban 20 asks 44 there, so below 768px the floor's controls
  are 44 and its cell padding 6 (`density-floor-fine` holds the 40). Every density block declares those hooks again, so they resolve on the element that carries the
  attribute. Also built, not in the plan: a `default` block that writes the profile's own values back
  inside a region that set another density (the workbench's Density control inside a compact page);
  `--text-body-leading` 1.5rem on the floor, where the body is 16px (the plan gives the floor's body
  size but not its leading); `comfortable` is gone, and a value no group names selects nothing.
  **Amended by Δ-142:** the floor groups (`density-floor`, `density-floor-fine`, `density-floor-coarse`)
  and every floor value above are withdrawn; the compact and `default` blocks carry `--row-height` and
  `--cell-padding-y` only, since no density moves a control.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-65 · The wave 1 roles and hooks, values only.** `APPROVED` (wave 1 plan 3.1; W1-05). Roles:
  `--canvas-hover`, `--canvas-pressed`, `--panel-hover`, `--panel-pressed`, `--panel-card`,
  `--shell-edge`, `--row-divider`, `--header-divider`, `--card-border`, `--secondary-hover`,
  `--secondary-pressed`, and `--destructive-hover` (#a83730 light, #973c34 dark, between rest and pressed:
  1.09 and 1.10 apart, white on it 6.45 and 6.97), in place of the destructive button's opacity 0.9. In
  presentation each new role aliases what presentation draws today (the hover and pressed steps, the
  card, the border; `--shell-edge` transparent), so nothing there moves. Hooks, in `HOOK_VAR`:
  `--row-divider-width` 1px, `--badge-radius` 4px, `--badge-height` 24px (20 in operations),
  `--badge-weight` 600 (500 in operations), `--fw-heading` 600, `--tracking-display` (-0.025em, -0.02em in
  operations), `--text-body-leading` (1.6, 1.25rem in operations), `--sidebar-rail-width` 4rem. Unlike
  wave 0's hooks, their defaults are the v4.0.0 look. `scripts/test-registry.mjs` lists the eight that
  have no reader yet with the item that adds one (`WAVE1_PENDING_HOOKS`), and fails once a reader lands
  until the item takes it off. Operations light `--muted-foreground` is 3.97:1 on `--secondary-pressed`
  (#d6cdb9): a secondary button's steps carry only `--secondary-foreground` (10.90), so the test holds
  them to that.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-66 · The proposals are retired.** `APPROVED` (wave 1 plan 5, first part; W1-08).
  `proposals/index.json` gives each entry a `status`: `in-base` (A, `a-opt-lines-tables`,
  `a-opt-density-toggle`), `answered` (the other four options), `archived` (B, B2, C, H); `recommended`
  is false on all. A's and the six options' `tokens.css` are comments now, so an old link loads nothing;
  their READMEs stay as the record of what Kaleb compared. B, B2, C and H stay as written, as history.
  The showcase's Proposal menu lists only entries with no status, and an address naming a retired slug
  loads without an overlay (`tests/e2e/showcase.spec.ts`). The checks and baselines that ran with A as an
  overlay run on the base: `tests/e2e/proposal-options.spec.ts` and the 16 `-a-quiet-canvas` matrix
  baselines are deleted. Hiding the empty menu and the frozen v3.10.0 compare are slice 2's (W1-15).
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-67 · The task scenario keeps a literal 6px corner and takes the 44px row.** `APPROVED` (wave 1 plan
  3.1; W1-01). The plan has `--task-radius` read `var(--radius)`. The scenario compiles under
  `[data-scenario="task"]` in either profile, and the showcase draws the task page in all four
  quadrants: under presentation's 10px the 20px tick became a circle, which reads as a radio button.
  DESIGN.md puts the scenario inside operations, where `--radius` is 6px, so a literal 6px gives
  operations the same corner and leaves presentation's drawing as it was. `--task-row-height` is 44px
  (was 48), the operations base row, also a literal (D-65 keeps the density setting out of the
  scenario); the presentation quadrant of the task page shows it too. Whether the tick should read
  `--radius-sm` (4px, a small mark by Δ-60) is for the slice that touches `task-check`.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

- **Δ-68 · Static twins of the shell and its navigation.** `APPROVED` (wave 1 plan 3.9 and 3.11; W1-13).
  `css/components.css`: `ud-app-shell` gets the work panel of D-69 (the inset, corners, rim, divider,
  clipping, panel fill and panel ladder, and the body size), and loses the rule that forced its toolbar's
  controls to the compact height. New: `ud-nav` (the sidebar's column), `ud-nav-item` (`aria-current="page"`
  for the current page; the label in a `<span>`, a `ud-counter` last), `ud-nav-group` as
  `<details><summary>` (the summary is the heading; `open` shows the items), and `ud-counter`. Each reads
  the same tokens as its React twin (`tests/component-css.test.mjs`); `ud-nav-item` joins the classes that
  lend a press (`bin/rules.mjs`). Shown in the workbench static rows of app-shell, nav-item and counter,
  `tests/fixtures/app-shell-components.html`, and a `ud-counter` beside the "Articles" heading of
  `examples/static-catalog.html`. A static page has no rail and no counter cap.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-69 · Counter reads a new hook, `--counter-height`.** `APPROVED` (wave 1 plan 3.5; W1-11, D-72). The plan
  gives Counter 18px in operations and 20px in presentation and names no token, so the hook carries it:
  20px by default, 18px in operations (`tokens/udesign.tokens.json`, `tokens/functional.tokens.json`).
  Its least width is its height, so a one-digit count is square. Neutral tone, `--badge-radius` corners,
  the numeric family with tabular figures, the text-xs size at weight 500. `max` shows "99+" and keeps the
  full count as its text.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-70 · The Appearance hook ships as `components/ui/use-appearance.ts`.** `APPROVED` (wave 1 plan 3.3;
  W1-14). The plan names `registry/new-york/hooks/` or `lib/`. The showcase, the tests and the type check
  resolve `@/components/ui/*` to `registry/new-york/ui`, and `scripts/test-registry.mjs` holds every
  registry file to that folder, so the hook sits beside the components: `registry/new-york/ui/use-appearance.ts`,
  item type `registry:hook`, target `components/ui/use-appearance.ts`, in the `core` bundle. A product imports
  it from `@/components/ui/use-appearance`. The workbench coverage test lists hooks apart: a hook draws
  nothing, so it names where it is shown instead of a matrix.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-71 · The showcase compares against a frozen v3.10.0.** `APPROVED` (wave 1 plan 5; W1-15). v3.10.0 is
  built but not tagged, so `history/` has no snapshot of it. Its tokens are frozen at
  `showcase/public/frozen/v3.10.0/tokens.css` (`git show 3e85687:dist/tokens.css`, LF), the Tokens picker
  lists it as "v3.10.0 (frozen)" while `versions.js` lacks it, and compare opens on
  `frames=v3.10.0:none,current:none`: wave 0's look beside the worktree. A frozen frame loads the old
  tokens under today's components, so it shows the token change, not the component change. The Proposal
  menu, its compare menus and the `[` and `]` shortcuts hide while no proposal is live (all are retired,
  Δ-66). When v3.10.0 is released, its history snapshot replaces the frozen file and the entry goes.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

- **Δ-72 · A field in a card in the panel reads a new role, `--panel-card-field`.** `APPROVED` (wave 1 plan
  3.6 and 2.11; W1-16, D-71). Plan 3.6 says a card in the panes, a Dialog or a Sheet turns its fields
  white. Fields fill with `--background`, so the card must set `--background` for what sits in it. Set to
  `--card`, it would turn presentation's fields white in a card in a dialog, where they take the page tone
  everywhere else. So a role carries it: `--panel-card-field` is `--card` in operations (white light,
  #191714 dark, the panel's own fill) and `--background` in presentation, so presentation does not move.
  `tests/contrast.test.mjs` holds it 1.03:1 or more off `--panel-card` and the field border 3:1 on it.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-73 · How Card, Dialog and Sheet carry D-71.** `APPROVED` (wave 1 plan 3.6 and 2.11; W1-16). Card
  draws `--card-border` (transparent in operations, `--border` in presentation, planner's reading),
  `--radius-lg`, `--shadow-2` (none in operations), and its fill through `--card-fill`, a property of the
  component, not a token, so a caller's `bg-*` still replaces it through `cn` (the production table's
  selected card). Inside `[data-slot=app-shell-panes]`, `[data-slot=dialog-content]` or
  `[data-slot=sheet-content]` it sets `--card-fill: var(--panel-card)`, `--background:
  var(--panel-card-field)` and the canvas hover and pressed steps, through `:where()` so a caller still
  wins; `ud-card` does the same inside `ud-app-shell-panes` (no static Dialog or Sheet ships). Dialog and
  Sheet content scope the panel's hover and pressed steps, as the work panel does: in operations light a
  control's hover in a dialog is #f4f1ea (was the canvas's #efe9dd); dark and presentation do not move.
  `CardHeader` stays a column and turns into a two-column grid only when it holds the new `CardAction`
  (title at the start, one secondary or ghost action at the end, never the accent), so a page that made
  its header a row keeps it. `CardTitle` reads `--fw-heading`.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-74 · Static twins of the card and the table.** `APPROVED` (wave 1 plan 3.4, 3.6 and 3.8; W1-16,
  W1-19). `css/components.css`: `ud-card` reads `--card-border` and `--card-fill` and takes the panel card
  inside `ud-app-shell-panes`; `ud-card-header` holds a title and one action on a line. `ud-table` draws
  `--row-divider` at `--row-divider-width` on the cells of every body row but the table's last (the row
  draws nothing, so the line shows with collapsed or separate borders), `--header-divider` inside the
  header cells as an inset shadow, so it sticks with them; `ud-table-sticky` on the `<table>` sticks the
  header cells on `--card-fill` or `--card`; `ud-table-group` on a body `<tr>` is a group heading at the
  row's height, 12/16 600 muted; `ud-table-sort` is a compact ghost button in a `<th>`, its arrow a CSS
  mask of lucide's own `chevrons-up-down`, `arrow-up` and `arrow-down` paths (ISC), picked by the `th`'s
  `aria-sort`, before the label in a numeric column. `tests/component-css.test.mjs` holds each mask's
  paths equal to the icon Table renders and each rule to the tokens React reads; `ud-table-sort` joins
  the classes that lend a press (`bin/rules.mjs`). The static hover now skips a selected row and a
  group heading, as Table's does. `examples/static-catalog.html` groups its sizes table; it shows the
  sort and sticky classes in a comment only, since a static page sorts nothing.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-75 · Table's details.** `APPROVED` (wave 1 plan 3.8; W1-18). The row line sits on the cells
  (`[tbody>&>*]`), and only the last row of the last body loses it, so a grouped table keeps the line
  between its groups (as `a-opt-lines-tables` did). A footer row draws no line under it: it is the table's
  last row. `aria-sort` is written only on the sorted column; a sortable column at `none` has none (ARIA
  1.2) and shows `ChevronsUpDown`. The sort control is the registry Button (ghost, compact), which
  carries its own press, so `tests/motion-adoption.test.mjs` exempts `TableHead` with that reason. A
  group heading is never hovered. A sticky header needs an opaque fill: it takes the card's
  (`--card-fill`, or `--card`), which is the work panel's and a card's; on the bare canvas it shows as a
  white strip, so a sticky table belongs in the panel or a card. The production table page uses
  `stickyHeader`, `sort` and `onSort`, and `data-row="group"`; its sticky first two columns stay the
  page's own until wave 3.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-76 · A list row separates by space; the queue's two-line row is `--row-height` plus 16.** `APPROVED`
  (wave 1 plan 2.8 and 2.9; W1-20, D-70). A two-line list row is `--row-height` plus 16 (60; 52 compact;
  72 floor); a one-line list row is `--row-height`. The queue's rule says so as its comment and stays page
  CSS until ListRow (wave 3) makes it a variant. With no line under them, the record's phone list of
  order lines and the floor's "Next in queue" rows start on the card's own inset (`--surface-padding`,
  where they sat a few pixels outside it), and the record's rows take 12px above and below (they had
  `--cell-padding-y`, which is 0 on touch); its subtotal sits under a rule, as `TableFooter`'s does. The
  task tool's dev list keeps its box and loses its row lines.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-77 · MetricCard's change.** `APPROVED` (wave 1 plan 3.6; W1-17, D-71). New props: `change` (the
  signed figure, "+8", "−4 points", "±0") and `trend` (`up`, `down` or `flat`; by default from the tone:
  positive up, negative down, neutral flat). The change is drawn in the tone's
  `--metric-*-foreground`, in the numeric face, with lucide `ArrowUp`, `ArrowDown` or `Minus` before it;
  `detail` follows in the muted text. `trend` exists because the arrow says which way the figure moved
  and the tone whether that is good: fewer reprints is a positive change with a down arrow. A
  MetricCard with a tone and no `change` now shows no tone at all (the card has none): the showcase's
  kitchen sink gains a change.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-78 · Button: one height, and its own steps.** `APPROVED` (wave 1 plan 3.5; W1-21, D-69). Every
  size is `--control-height` high; compact narrows only the padding, so presentation's compact button
  goes from 36 to 44 and `--control-height-compact` loses Button as a reader (the hook stays for other
  readers). The icon size is a `--control-height` square, never below the touch target. The static
  `ud-btn` has no block padding and keeps its 1px transparent border, so it is 2px wider than a React
  secondary button, as it was. The table's sort button inherits the header's text size. The
  `ud-table-sort` control is `--control-height` high. Secondary hover and pressed, destructive hover and
  pressed read their roles in React and static (`ud-btn-destructive` and `ud-btn-link` are new).
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-79 · Pending details.** `APPROVED` (D-73; W1-21). React: while pending the hover and active
  classes are removed (so the button does not step under the pointer), the press scale is 1, the
  cursor is `progress`, and the click handler stops both the default action and the event, so a submit
  button does not submit. The Spinner (`data-slot="button-spinner"`) starts at opacity 0 and fades in
  after `--motion-delay-indicator`. Static: `pointer-events: none` (so no progress cursor), the label
  hidden by `-webkit-text-fill-color` and its children at opacity 0, the ring an `::after` on
  `ud-spin`, with `@starting-style` for the delay. `tests/motion-adoption.test.mjs` no longer exempts
  `--motion-delay-indicator`: Button reads it.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-80 · Fields at 32 and the close button's room.** `APPROVED` (wave 1 plan 3.7; W1-22, D-41,
  Δ-25). Input and the Select trigger keep `--field-padding-y`; NativeSelect sets padding-block 0 so its
  one line centres (A rule 6). A Textarea with `rows` is `--control-height` tall at one row, its padding
  computed from the line (`(--control-height - 1lh - 2px) / 2`); one without `rows` keeps 6rem. The
  Textarea workbench gains a "one line" row. The close button is a `--control-height` square 8px from
  the corner, and the title row's room is computed from it: inline end `--control-height + 12px -
  --surface-padding` (4px clear of the button), min-height `--control-height / 2 + 12px -
  --surface-padding`, so the next row starts under the icon at 32, 40 and 44.
  The static native select is new: `ud-native-select` wraps a `select` with lucide's `chevron-down` as a
  mask, and lends its press like the others (`bin/rules.mjs`).
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-81 · Hover on Checkbox, Switch and Tabs.** `APPROVED` (wave 1 plan 2.3 and 3.10; W1-23). An
  unchecked Checkbox and Switch take `--canvas-hover` under the pointer, a checked or mixed one
  `--primary-hover`; a checked one pressed takes `--primary-pressed` (it took the unchecked step). The
  Tabs list sets the canvas ladder on itself, so an inactive tab's hover and press read
  `--canvas-hover` and `--canvas-pressed` on the muted fill; the active tab keeps its fill under the
  pointer. The forced-state matrices show the hover row (`workbench-controls.spec.ts`).
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-82 · Badge details.** `APPROVED` (D-72; W1-24). Badge gains `busy`, writes `data-variant`, and
  exports `toneIcons`. A caller still passing `variant="outline"` gets the tag at run time and a type
  error. The icon is sized from the line (`--text-sm-leading` minus 4px), so 14 in operations and 16
  in presentation without a hook of its own. The tag's padding is computed from `--badge-height`, so the
  height hook alone sets both. Call sites: the job queue's method chips (outline) become neutral tags;
  the queue, record, table and floor status badges lose their dot icon; the card page's status uses
  `variant="icon"`. The floor's larger badge text stays the page's override. Alert keeps its own icons
  (`tones.tsx`), which do not match the badge's: a later wave decides whether they should.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-83 · The static badge and spinner.** `APPROVED` (D-72; W1-24). Each tone class sets
  `--badge-tone-surface`, `-foreground`, `-solid`, `-solid-foreground` and `-icon`; the icon look's
  `::before` is a CSS mask of the tone's lucide icon as an SVG data URI, coloured
  `--badge-tone-foreground`, held equal to lucide-react's own icon nodes by
  `tests/component-css.test.mjs`. `ud-badge` sets `border: 0`, since a page's preflight would otherwise
  draw one. `ud-spinner` (16px) and `ud-spinner-sm` (12px) are new; a busy icon badge hides its icon
  and shows the spinner in its place.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-84 · lucide-react is pinned.** `APPROVED` (W1-24). Every registry item that imports lucide-react
  lists `lucide-react@~1.91.0`, the version the static masks are drawn from (the toolchain move installed
  1.91; 0.435 also has the seven names, but its paths differ). In 1.x `TriangleAlert` and `OctagonAlert`
  are aliases of `triangle-exclamation-point` and `octagon-exclamation-point`; the test follows the alias.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-85 · `ud-alert`, the twin of Alert.** `APPROVED` (roadmap spec 21; W1-25). The static class reads
  what Alert reads today: the tone's surface, border and foreground through `--alert-tone-*` (set by
  `ud-alert-neutral` to `ud-alert-brand`; `ud-alert` alone is neutral), `--radius-lg` corners, the
  `--border-width` hairline, 16px padding, an icon first at 16px with the text moved over 1.75rem,
  `ud-alert-title` at 600 and `ud-alert-description` at `--text-sm`. An alert is not a card, so D-71
  leaves its border. Actions, a dismiss and the `flush` form wait for wave 2, with the React side, so the
  twins stay in step. A static page writes `role="status"` or `role="alert"` itself (D-48). The Alert
  matrix gains its static row under every tone and layout.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-86 · `ud-skeleton`, and Skeleton's pulse back on its motion role.** `APPROVED` (W1-25). The static
  class is the muted fill at `--radius`, pulsing to half opacity once per `--motion-duration-ambient`
  (1200ms) on `--motion-easing-standard`, only under `prefers-reduced-motion: no-preference`. Building it
  showed that the React Skeleton ran at Tailwind's 2s since the toolchain move: under Tailwind 4 its
  separate `[animation-duration:…]` sorts before `motion-safe:animate-pulse`'s shorthand and loses.
  Skeleton now writes one class, `motion-safe:animate-[pulse_var(--motion-duration-ambient)_var(--motion-easing-standard)_infinite]`
  (Tailwind 4 still emits its `pulse` keyframes), so both twins pulse alike; `scripts/test-registry.mjs`
  and `tests/e2e/static-catalog.spec.ts` hold it. The static catalog shows no skeleton, since nothing on
  it loads; its comment shows the markup.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-87 · `--tracking-display` has its reader.** `APPROVED` (D-69; W1-27). The generated `.ud-display`
  helper reads `letter-spacing: var(--tracking-display, <its own value>)` in both profiles (-0.025em
  presentation, -0.02em operations), so nothing moves and a page or region can set the hook.
  `scripts/test-registry.mjs` reads the typography helpers of `dist/tokens.css` as a reader source.
  `--sidebar-rail-width` stays published with no reader until the rail (W1-12, wave 4).
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-88 · Static-only workbench pages.** `APPROVED` (D-74; W1-25). Each new pattern has a workbench page
  under the name its React twin will take (`search`, `progress`, `steps`, `pagination`, `disclosure`),
  `source: 'css/components.css'`, its React rows a note that the twin comes in wave 3. The page header's
  Install line says no React item exists yet. `tests/workbench/coverage.test.ts` lists them in
  `STATIC_ONLY`, and the e2e coverage spec opens them, checks them at 375 and runs axe on them. The
  Pagination page shows rest and focus only: four columns would wrap a run of pages, and its hover and
  press are the shared ladder steps, held by `tests/component-css.test.mjs`. The Skeleton and Spinner
  pages gain static rows (`ud-spinner` shipped in slice 4, Δ-83).
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-89 · The static catalog uses static batch 1.** `APPROVED` (W1-25). `examples/static-catalog.html`
  gains the order's steps in its head, a search field and pagination around its articles (the count is
  now 8, four to a page), the sizes received as a progress bar with an info alert, and a questions band
  of two disclosures; placeholder fr-CA copy, no real data. New `tests/e2e/static-catalog.spec.ts` runs
  axe and the 375 overflow check on it in all four quadrants. That found a defect older than this wave:
  the sizes section and its table region had the same name ("Quantités par taille", axe
  landmark-unique); the region is now "Tableau des quantités par taille".
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-90 · The documents follow the wave.** `APPROVED` (W1-27). DESIGN.md: the frontmatter notes the
  operations corners, heights and card border in comments, its button padding is `0px 16px` (the height
  sets the block size), and `rounded.sm` reads 7px, the presentation token since before this wave (it
  said 6px); "Theme behavior" becomes "Appearance: theme and density"; the responsive contract gains the
  32/44/40 table and the row hooks; the operations profile, task rules 1, 5 and 11, Containment and bans
  20 and 33 follow D-69 to D-71; the ban 33 change amends D-50's ban 33: a padding role is geometry.
  AGENTS.md rule 3 says what D-73 built. README: the static batch 1
  classes, the pointer and density sizes, the two missing hooks, and "Tailwind compatibility" now says
  Tailwind 4 only and maps the roles with `@theme inline` (a plain `@theme` resolves them at `:root`, so
  a region with its own profile or density kept the page's values).
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-91 · The imitation pages' rebuild is cut from wave 1.** `APPROVED` (W1-26, a cut line in the plan).
  Login, Dashboard and Analytics stay on the showcase imitation (`showcase-card`, `showcase-badge`,
  `showcase-button`) and keep their "imitation" mark in the rail. The rebuild from registry parts moves
  to wave 2 (lead's reading of the plan's cut order: it was to go before W1-25's patterns).
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-92 · A field's focus is its border in the focus colour.** `APPROVED` (Kaleb, 2026-12-12, browsing
  wave 1: "this double seelct bug is weird", his screenshot the record page's Due date field). Amends
  DESIGN.md "Interaction states", where a field drew its ring inside its border. What drew the lines,
  measured on `?page=ops-record` in both themes, by a mouse click and by Tab: the showcase's fallback
  ring (`input:focus-visible`, 2px at a 2px offset) sat outside any cascade layer, so under Tailwind 4 it
  beat the field's own utilities, which sit in one: a ring 2px outside the field, a gap, then the
  field's 1px `--input` border with its own 2px inset ring inside it. Inside a workbench cell the
  fallback is off, so the field pages looked right. Even alone, the inset ring inside a grey border read
  as two lines. Now, as GitHub Primer and Linear draw it, the border itself takes the focus colour:
  Input, Textarea, NativeSelect and the Select trigger draw a `--focus-ring-width` outline in
  `--interactive-focus` at minus its width, over the border, as `ud-input` and `ud-native-select`
  already did, so React and static draw the same pixels, and no box-shadow ring is left. It stays
  inside the field's box, so a table cell, toolbar or sheet that clips cannot cut it. While an invalid
  field has focus the ring covers its danger border (FieldError still says what is wrong, ban 11). It is
  an outline, so forced colours keep it, in the system's highlight colour. The showcase's fallback ring
  moves into Tailwind's base layer, so a component's own ring wins over it, as in a product. Same in
  both profiles and themes, by mouse and keyboard. The date field's blue segment highlight is the
  browser's own and is left alone.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-93 · The pointer says what a press does.** `APPROVED` (Kaleb, 2026-12-12: "most buttons dont use
  the clicl effect the mouse stays the same weird"). Tailwind 4's preflight sets `cursor: default` on a
  `<button>`, so the React parts lost the hand the static `ud-btn` kept. Every enabled interactive part
  shows the pointer: Button and IconButton (and so the Table's sort header and any trigger drawn as a
  Button), the Tabs trigger, ChoiceGroup's choices, Checkbox, Switch, TaskCheck, the Select trigger and
  its items, NativeSelect, Slider (the track and the thumb), the Dialog and Sheet close, NavItem,
  NavGroup's heading and Pressable. A disabled one shows not-allowed and a pending Button progress, as
  the static twins do. A disabled part no longer sets `pointer-events: none`, which hid any cursor: the
  browser sends a disabled button no click, and its look holds, because `:active` matches a disabled
  button on a real press in Chromium, Firefox and WebKit (measured): the disabled colours come after the
  hover and press steps, and the press scale and the pressed fills apply to an enabled control only.
  That also stops disabled Checkbox, Switch, TaskCheck, Slider, Select trigger and NativeSelect, and a
  disabled chosen ChoiceGroup choice, from pressing, which they did (the Slider's tie is
  `wave-1-approval.md` open issue 10). Static: `ud-btn:disabled`,
  `ud-pressable:disabled`, `ud-nav-item:disabled`, a disabled `ud-native-select` and the disabled end
  of `ud-pagination` show not-allowed; a pending `ud-btn` shows progress and no variant hovers or
  presses it (its script ignores the click, as it ignored the key); `ud-native-select`'s select shows
  the hand. `ud-btn[aria-disabled="true"]` without `aria-busy` still lets the pointer through, since it
  may sit on a link the browser would follow. Pressed with a real mouse (down, no up) on every part:
  each enabled one changes in all four quadrants, each disabled one does not in operations light (the
  rules that withhold a press read no colour, so one quadrant holds them) (`tests/e2e/press.spec.ts`).
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-94 · NavItem's press steps the fill; a disabled current item dims.** `APPROVED` (Kaleb's press
  remark above). NavItem's hover outranked its press, as `ud-nav-item`'s did, so pressing an item that
  was not current showed only the 0.995 scale, which reads as nothing: hover now leaves a pressed,
  disabled or current item alone, and the press shows `--interactive-pressed`, React and static. A
  disabled current item keeps its tab fill and dims its label in React too
  (`disabled:aria-[current=page]:`), as `ud-nav-item` already did.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-95 · The production table's selected row shows its fill.** `APPROVED` (a review of the built pages,
  2026-12-12, after Kaleb browsed wave 1; the approval walk-through's stop 2). The page's opaque row fill
  `[&_tr[data-job]]:bg-[var(--card)]`, there so its two sticky columns hide what scrolls under them, has
  specificity 0,2,1 and beat TableRow's `data-[state=selected]:` fill at 0,2,0, so a ticked row stayed
  #ffffff light and #191714 dark. The page rule now skips a selected row
  (`[&_tr[data-job]:not([data-state=selected])]:`); the selected fill (#f3ead9 light, #382f25 dark) shows,
  and the two sticky cells inherit it. The hover rule still wins on an unselected row. Showcase only.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-96 · A select reads the canvas ladder.** `APPROVED` (same review). A select rests on `--background`,
  the canvas tone; in the work panel and in a Dialog or a Sheet, operations light's hover is
  `--panel-hover`, the same #f4f1ea, so "Filter by status" and "Group by" showed no hover (measured,
  rest and hover both rgb(244, 241, 234)). NativeSelect's `<select>`, SelectTrigger and the static
  `.ud-native-select > select` set `--interactive-hover: var(--canvas-hover)` and
  `--interactive-pressed: var(--canvas-pressed)` on themselves, as wave 1 plan 2.3 asks of a control on a
  canvas-tone fill (TabsList, Checkbox and Switch already do): #efe9dd on #f4f1ea. The production table's
  group heading row does the same for its toggle on the muted fill. Presentation and dark draw the same
  values as before, since there the ladders alias. The NativeSelect and Select matrices, taken on the
  page surface, did not move.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-97 · A sticky header keeps the focused row in view.** `APPROVED` (same review; WCAG 2.4.11, AA).
  Going back up the production table with Shift+Tab at 1280x800 and 1280x720, "Select UD-2047", "UD-2043"
  and "UD-2059" landed with their top at 130 under a sticky header that ends at 167: 0% visible. `Table
  stickyHeader` adds `scroll-pt-[var(--table-head-height,var(--row-height,var(--touch-target-min)))]` to
  its scroll region, and `.ud-table-scroll:has(> .ud-table-sticky)` sets the same `scroll-padding-top`,
  so the browser scrolls a focused control into view below the header. Measured after: over 44 steps,
  default and compact, no control lands under it.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-98 · Static mask icons paint in forced colours.** `APPROVED` (same review). In forced colours the
  browser paints every background Canvas, so each icon a static class draws as a CSS mask over a
  background vanished (`.ud-native-select::after` and `.ud-search::before` computed rgb(255, 255, 255)),
  while the React twins keep their SVG icons. One `@media (forced-colors: active)` block in
  `css/components.css` sets `forced-color-adjust: none` and `background: CanvasText` on every mask (the
  badge icon, the sort arrows, the native select's chevron, the search magnifier, a done step's check,
  the pagination and disclosure chevrons), GrayText on a disabled select's chevron and a pagination end
  with nowhere to go, and keeps a done step's number hidden (Canvas behind a transparent figure). Every
  class it covers is new in wave 1. `tests/component-css.test.mjs` fails on any future mask the block
  does not cover.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-99 · The task panel's ticked step shows its check.** `APPROVED` (same review; the approval
  walk-through's stop 5). The page rule `.tt-subitems li[data-checked="true"] span` also reached TaskCheck's
  box, a span inside the li, so the check on "Check the thickness on the spec sheet" was #685f52 on
  #0f7a6c, about 1.2:1. Older than wave 1. The two rules now reach the step's own text only
  (`li > span`: Shown and Content both render one); the check is white on #0f7a6c in light and ink on
  #4fc7b2 in dark. Showcase only.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-100 · The Appearance example shows the density only where it applies.** `APPROVED` (same review).
  On `examples.html?screen=appearance&design=presentation` the Densité choice changed nothing:
  presentation reads no density (D-70), and D-11 says no dead controls. `AppearanceSettings` takes
  `density` (default `true`) and renders the Densité group only when it is true; the showcase passes it in
  operations only, and the header comment says a presentation product passes `density={false}`. Its title
  and description move from 4px to `--space-2` (D-50). `tests/e2e/showcase.spec.ts` sets the theme only
  in presentation.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-101 · Selecting rows moves nothing.** `APPROVED` (same review). The production table's view bar is
  `min-h-[calc(var(--touch-target-min)+var(--space-2))]`, border-box, so with its 1px line it was 40 at
  rest and 41 once the 32px bulk actions came in, and the table moved 1px (measured, the header's y 258.53
  to 259.53). The minimum now adds the line, `+var(--border-width,1px)`, and the line reads the same hook:
  41 in both states, 53 at 375. The eight ops-table page baselines move 1px down below the bar and were
  regenerated after their diffs were read. Showcase only.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-102 · The table workbench's static tags carry their tone.** `APPROVED` (same review). The static row
  drew `<span class="ud-badge">` while the React row passes `tone` to StatusBadge; it now writes
  `ud-badge ud-badge-<tone>`. No baseline holds the Table matrix. Showcase only.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-103 · The Appearance page paints a stored theme before React mounts.** `APPROVED` (same review).
  `showcase/examples.html` hard-coded `data-theme="light"` and read no `&theme=`, so a stored dark theme
  painted light until React mounted (it waits for the fonts). With `screen=appearance`, its head script now
  runs the string `appearanceScript("ud-appearance")` returns, as a product puts it in `<head>`
  (`tests/components/wave1-finish.test.tsx` holds the two equal). That page's theme is switched with its
  own Clair, Sombre and Système choices; the approval list says so.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-104 · The v4.0.0 consumer notes match the consumers.** `APPROVED` (same review, checked in the
  sibling repositories). CHANGELOG "Unreleased: v4.0.0" now says: `--sidebar-accent` in operations is the
  current item's fill, not a hover tint (GlobalVision's shadcn Sidebar reads it for hover and active, so
  until the rail in wave 4 its menu hover points at `--interactive-hover`); GlobalVision re-adds
  `choice-group` (the Appearance example imports it), maps its Button sizes (sm to compact, lg to default,
  icon-sm and icon-lg to icon) before re-adding, gets the plain `buttonVariants` through `table`, sets codes
  in `--font-data` to keep them mono, and sees unsized text in AppShell move from 16px to 14/20; density
  is set on `<html>` only (D-70; the region form is for documentation surfaces, Δ-64); Boutique's 49
  wrapping buttons add `py-2`; UDesign Pages' `.ud-btn` sets its own size, and its three local badge
  classes that set only `border-color` add a border, with a new `public/design-system/v4.0.0/` copy and
  its two pins moved.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-105 · The records agree.** `APPROVED` (same review). DESIGN.md task rule 5 said counts and codes
  share one face; it now says counts take the body face and codes stay mono (`--font-data`), as D-69 and
  D-65 departure 5 say. DESIGN.md's D-19 figures paragraph gains the D-69 note. D-69 "Keeps" no longer
  lists ban 12 (D-72 amends it: a badge is a 4px tag) and says ban 33 is amended by Δ-90 (a padding role
  is geometry); D-69's task bullet says the literal 6px corner (Δ-67) instead of "the profile's corners".
  The approval list runs to this entry, has a line for Δ-92 to Δ-105, and marks open issue 10 fixed by
  Δ-93.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

### D-69 · The operations archetype is A. Quiet Canvas · `APPROVED` Kaleb, 2026-12-13

Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

**Kaleb, 2026-12-11, on the look:** "the more im looking at it the more im liking the A So swithc to that".
**On control size:** "32 everywhere on a mouse (Recommended)". On the field border, his answer to wave
0's contrast question (D-67 (c)), "Yes, build all as proposed (Recommended)", is the later one, so it
wins over A's lighter field border in operations light (wave 1 plan 2.5). This records his answers; it becomes `APPROVED` only when he approves the built
pages in the browser, both themes and 375px.

**What it is:** A's values become the operations profile's own tokens (`tokens/functional.tokens.json`,
`tokens/conditions.tokens.json`), with the fixes of Δ-60 to Δ-64, and its stylesheet rules become
component code in wave 1's later slices, never a global sheet of slot selectors.

- One white work panel (`--shell-panel`) inset 8px from md, 10px corners, a 1px `--shell-edge` rim, on a
  stone canvas (#f4f1ea light, #11100e dark); the sidebar on the canvas, 15rem, no edge; the current nav
  item a tab of the panel (`--sidebar-accent`).
- Lines light: `--border` #e4ded0 light, #3d362d dark (Δ-287; #474036 until v5.2.0). One secondary fill, #e9e3d6 light, #2b2722 dark,
  with its own hover and pressed. Two hover ladders: the canvas's (the default, `--interactive-hover`)
  and the panel's, which the work panel, a Dialog and a Sheet scope. `--muted-foreground` #685f52 light.
- Corners 4/6/10 (Δ-60). No shadow on the page; an overlay's `--shadow-3` carries a 1px ring.
- Type: display 24 at -0.02em, h1 20, h2 16, h3 14, every title 600; body 14/20; secondary 13/18; label
  12/16. Figures in Geist with tabular digits; mono only for codes.
- Sizes: 32px controls on a mouse from md, toolbars and the compact size included; 44 on touch and below
  768px; 40 on the floor. 44px rows, 36px header rows, a 44px toolbar, 16px padding, control padding 12
  (10 compact), a 2px focus ring at a 1px offset, content up to 64rem.
- The task scenario keeps a literal 6px corner (Δ-67) and a literal 44px row (D-65 keeps the density
  setting out of it).

**The shell and its navigation (slice 2, W1-10, W1-11; wave 1 plan 3.9):**

- `AppShell` from md: the toolbar and the panes are one work panel, `--shell-inset` from the top, right
  and bottom of the viewport, `--shell-radius` corners, a 1px `--shell-edge` rim (transparent in
  presentation), the toolbar's bottom line `--header-divider`, the panes clipped to the corners and
  filled `--shell-panel`. Inside, the hover and pressed steps are the panel's (`--interactive-hover:
  var(--panel-hover)`, pressed likewise), set on the toolbar and the panes. Below 768px the panel runs
  full bleed: no inset, no corners, no rim, the panes still filled `--shell-panel`. In presentation the hooks
  draw nothing (no inset, no corners, a transparent rim, a transparent fill), but the rim still takes
  1px from md, so its panes sit 1px in (builder's reading, a default stated as such: one geometry
  for both profiles, no extra hook for the rim's width).
- The sidebar sits on the canvas, `--sidebar-width` 15rem, its edge `--sidebar-border-width` (0 in
  operations). `AppShell` sets `--text-body` and `--text-body-leading` on itself, so a page no longer
  sets the body size (A issue 7). The toolbar is `--toolbar-height` (44, 56 on the floor) and its
  controls keep their own height: the rule that forced them to the compact height is gone, since every
  control is already 32 on a mouse from md.
- `NavItem` (new, `registry/new-york/ui/nav-item.tsx`): `--nav-item-height` high (32 on a mouse from md,
  44 on touch and below 768px, 40 on the floor), `--radius` corners, 8px inline padding, a 16px icon and
  an 8px gap, the label in `--text-body`. `current` sets `aria-current="page"`, drawn as a tab of the work
  panel (`--sidebar-accent`) with a 600 label, never the accent (rule 5). Hover and press take the ladder
  of the surface it sits on, the canvas in the sidebar. A Counter at the end shows `count` (D-72). `asChild`
  renders the router's link (ban 17). `NavGroup`: a 12/16 600 muted heading that is a disclosure button
  (`aria-expanded`), its items below in a labelled group; open by default.
- The ops pages' sidebars use NavItem, OpsQueue's with NavGroup. The rail (W1-12, `--sidebar-rail-width`)
  is not built: it moves to wave 4, the plan's cut line.

**Buttons and fields (slice 4, W1-21, W1-22, W1-23; wave 1 plan 3.5, 3.7, 3.10):**

- One height, `--control-height`: 32 on a mouse from md in operations, 44 on touch and below 768px, 40 on
  the floor (52 on floor touch); presentation stays 44. Button's compact size narrows only the padding
  (`--control-padding-x-compact`, 10 in operations); its icon size is the same square. The label is
  `--text-body` at 500 (W0-11). Secondary hover and pressed read `--secondary-hover` and
  `--secondary-pressed`, destructive hover `--destructive-hover`, never an opacity (Δ-78).
- Input, Textarea, NativeSelect and the Select trigger are `--control-height` high with `--input`
  borders; NativeSelect sits on one centred line (padding-block 0, A rule 6); a one-line Textarea
  (`rows={1}`) is as tall as an Input. The Dialog and Sheet close button is `--control-height` square
  and the title row leaves it room at any height (Δ-80).
- Checkbox, Switch and Tabs show a hover; the Tabs list is a muted fill, so its tabs read the canvas
  ladder (wave 1 plan 2.3, Δ-81).

**Supersedes:** D-19 items 2 (0px corners) and 4 (mono figures); D-27 items 1 and 2, including "Rejected:
16px" (display stays 1.71x its body, inside the 1.8x contract test); D-28 (cells follow the row, Δ-64).
**Amends:** D-20 (an inset work panel, a sidebar without an edge); D-33 and ban 20 (32 on a mouse from
md; 44 on touch and below 768; 40 on the floor); D-22 ("control height stays 44px" goes); D-41 and Δ-25
(the close button's room at 32px, slice 4); D-65 departures 1, 5 and 11 into the base; the DESIGN.md
"card" entry. **Keeps:** D-02, D-07, D-08, D-09, D-21, D-23 with bans 7 and 10, D-35, D-36, D-42, D-50
(but its ban 33, amended by Δ-90), ban 24, Δ-22, Δ-23 and every motion role. Ban 12 is amended by D-72
(Δ-105).

**Amended by Δ-142 (Kaleb, 2026-12-12: "Yep remove floor"):** every floor value above is withdrawn:
the controls' "40 on the floor" and "52 on floor touch", the toolbar's "56 on the floor", NavItem's "40
on the floor" and the "40 on the floor" in the amendment of D-33 and ban 20. Controls are 32 on a mouse
from md and 44 on touch and below 768px, the toolbar 44, with no density that moves them. `APPROVED`.

**D-11 · `APPROVED` amended (Kaleb, 2026-12-12: "B. Amend (Recommended)").** D-11 is his dictated
conviction: "UDesign values simplicity over minimalism", and "Density is not a fault in operations". A's
calmer screen departed from its consequences 1 and 2, so the approval page asked whether it supersedes
the conviction or amends it. He chose to amend: "simplicity over minimalism" stays; operations opens calm
(44px rows); a product may ship compact (36px) as the default for its dense screens, like the production
table. D-11's own record carries the amendment; Δ-106 builds it.

### D-70 · Row lines and density · `APPROVED` Kaleb, 2026-12-13

Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

**Kaleb, 2026-12-11, on row lines (Q6):** "Lists none, tables light (Recommended)". **On density (Q7):** "44
default 36 toggle but this is a main GLOBALVISION setting for example or anywhere in a project settings
not per page appearance mode is now more than just like or dark mode we have more options".

**Row lines:** lists (the job queue, task rows, the record's activity and property rows, the floor's job
rows) draw no line between rows; data tables (React `Table`, static `ud-table`) draw a light
`--row-divider` (#e4ded0 light, #3d362d dark, Δ-287; #474036 until v5.2.0) at `--row-divider-width` 1px under every body row but the
last, and `--header-divider` under the column header. `--border-width` stays 1px everywhere. A divider
carries no meaning on its own, so it has no contrast threshold.

**Row lines, built (slice 3, W1-18 to W1-20):** `Table` and `ud-table` draw `--row-divider` at
`--row-divider-width` on the cells of every body row but the table's last, and `--header-divider` inside
the column header's cells (Δ-74, Δ-75). Lists draw none: the job queue's rows, the task tool's task,
dev and activity rows, the record's phone list of order lines and the floor's "Next in queue" rows lose
their lines and separate by their own height and space (Δ-76). The production and record tables keep
theirs. `tests/e2e/pages.spec.ts` fails if any list row on the six pages draws a line under it, in a
border or a drawn `::before` or `::after`; `tests/e2e/workbench-table.spec.ts` measures the table's.

**Density, lead's reading (a default, stated as such):** density is an app-wide Appearance setting,
set once on the document root beside the theme: `<html data-density="compact">`. 44px rows by default,
36 compact on a mouse from md (44 on touch and below 768px), and the floor's 56, which a floor product
pins and no user chooses. Chosen in a product's settings page (GlobalVision, Boutique, any project),
never per table or per page. The design system ships the tokens (Δ-64), a `use-appearance` hook and an
Appearance settings pattern products copy (slice 2). The showcase's per-table "Compact rows" switch goes,
and the showcase gains a Density control beside its theme control. Density is operations only (planner's
reading: no presentation screen has dense rows).

**The Appearance setting (slice 2, W1-14, W1-15; lead's reading, a default stated as such):** one
registry hook, `use-appearance` (`registry:hook`, installed as `components/ui/use-appearance.ts`), holds
the pair a product's settings page offers:

- `theme`: `light`, `dark` or `system`. `system` follows `prefers-color-scheme` while the page is open;
  `data-theme` on `<html>` always holds the resolved light or dark.
- `density`: `default` or `compact`, written as `data-density` on `<html>`. The floor is not a user choice:
  a floor product pins `data-density="floor"` on `<html>` and the hook never overwrites it.
- It keeps the pair in `localStorage` (`"ud-appearance"`, or the product's key, or none), follows another
  tab, takes the value saved on the person's account as `initial` (it wins over the local copy), and calls
  `onChange` once per change so a product with accounts saves it per user. Each choice applies at once,
  with no save button, so the section spends no accent.
- `appearanceScript(storageKey)` returns a script for `<head>` that sets both attributes before the first
  paint, so the page never flashes the other theme.
- The pattern products copy: `examples/appearance-settings.tsx`, in fr-CA: "Apparence", "Thème" (Clair,
  Sombre, Système), "Densité" (Standard, Compacte), with README "Appearance".
- The showcase: a Density control beside the theme (Default, Compact, Floor; Floor is there to review the
  floor screens, which pin it themselves), the address key `density=`, written on `<html>` and sent to
  every compare frame. The workbench's density values become `default`, `compact` and `floor`. The
  ops-table page's density control, its per-table "Compact rows" switch and the `data-big-table` hook go,
  and so does the ops-queue page's row density menu.

**Amended by Δ-106 (2026-12-12, D-11 amended):** "never per table or per page" now has one exception, a
product's default for a named dense screen, which yields to the person's choice. `data-density` stays on
`<html>` only and stays the person's choice (or the floor's pin); the screen carries
`data-density-default="compact"`, a different attribute, so the person's choice still wins everywhere.

**Amended by Δ-142 (Kaleb, 2026-12-12: "Yep remove floor"):** the floor density is withdrawn. Density is
`default` or `compact` and nothing else; no product pins a density on `<html>`, so `data-density` is the
person's choice only. `use-appearance` keeps nothing pinned: a leftover `data-density="floor"` selects no
tokens (the operations profile's own values apply) and the hook replaces it. The showcase's Density
control and the workbench offer no Floor. The floor's job rows named under "Row lines" are Shop Floor's
press screen at the normal density (Δ-143). `APPROVED`.

### D-71 · Cards carry no border; tone lives in the content · `APPROVED` Kaleb, 2026-12-13

Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

**Kaleb, 2026-12-11 (Q4):** "No border ever, tone in content (Recommended)".

No card has a border in operations (`--card-border` transparent). A card is one tone step off what it
sits on: white on the canvas, `--panel-card` inside the work panel, a Dialog or a Sheet, where its
fields turn white and the canvas ladder comes back (wave 1 plan 2.11). Tone lives in badges, icons and
figures: a metric shows its change in the metric tone plus a sign or an arrow, never colour alone. No
card inside a card in operations. Planner's readings: presentation cards keep their neutral border;
MetricCard drops its tone fill and border in both profiles.

**Built (slice 3, W1-16, W1-17):**

- `Card` and `ud-card` read `--card-border`, `--radius-lg`, `--surface-padding` and `--shadow-2`, so an
  operations card has no border and no shadow and a presentation card keeps both (planner's reading).
- In the work panel's panes, a Dialog or a Sheet a card takes `--panel-card`, its fields
  `--panel-card-field` (white in operations, Δ-72), and the canvas hover and pressed steps come back;
  Dialog and Sheet content scope the panel's own steps, as the panes do (Δ-73).
- `CardAction` puts one secondary or ghost action on the title's line; `ud-card-header` is its twin.
- `MetricCard` has no tone fill or border in either profile (planner's reading). Its change carries the
  metric tone, a sign and an arrow (`ArrowUp`, `ArrowDown`, `Minus`), so it never rests on colour (Δ-77).
- The Card workbench page's tone block is this answer as it ships, built from registry parts with no
  page style on a card: a warning carrying its tone in a badge and an icon, a MetricCard, and a card
  holding a table with its action; inside a card, the same content as sections under a rule, never a
  card in a card. Options b and c are gone from it; roadmap.md section 6 keeps them.

**Amended by Δ-146 (Kaleb, 2026-12-12: "Arrow plus hidden word (Recommended)"):** the coloured arrow and
the sign stay, and a word only a screen reader hears says the direction before the change: "hausse" or
"baisse" ("stable" when flat, lead's reading), in English "up", "down" or "no change". `APPROVED`.

### D-72 · Badges: the tag and the icon · `APPROVED` Kaleb, 2026-12-13

Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

**Kaleb, 2026-12-11:** "I really like B but having icons for each will be hard to maintain so A and B".

**Lead's reading (a default, stated as such):** the status pill with a dot goes away everywhere: Badge and
StatusBadge, both profiles, React and the static `ud-badge`. A, the default: a square tone tag, tone fill
and tone text, 4px corners (`--badge-radius`), no dot, no border. B, a variant: a small icon in the tone
plus the word, no box, the icon fixed per tone (one lucide icon per tone, seven in all, chosen once in the
component), so no status ever needs its own icon. Both meet contrast and never rely on colour alone: A's
word and B's icon shape carry the meaning. Takes W0-09 (StatusBadge busy on the Spinner) and W0-04's
wrapped badge. Slice 1 built the badge hooks (20px tall at weight 500 in operations, 24px at 600 in
presentation); the components follow in slice 4.

**Built (slice 4, W1-24):**

- `Badge` `variant`: `subtle` is A, the default (the tone's `--tone-*-surface` fill and
  `--tone-*-foreground` word, `--badge-radius` 4px, no dot, no border; `--badge-height` 20 in operations
  at 12/16 and weight 500, 2px by 6px; 24 in presentation at weight 600, 4px by 8px). `icon` is B: the
  word in `--foreground` at `--text-sm`, no box, after the tone's icon in `--tone-*-foreground`, 14px in
  operations and 16px in presentation, 6px gap, `aria-hidden`. The icons, once, in `badge.tsx`
  (`toneIcons`): neutral `Circle`, info `Info`, success `CircleCheck`, warning `TriangleAlert`, danger
  `OctagonAlert`, progress `Contrast`, brand `Star`. `solid` stays. `outline` is removed (Breaking).
- `wrap` lets a long word break and keeps the `--text-xs-leading` line (W0-04).
- `StatusBadge` is a Badge whose tone is required. Its `icon` prop is removed (Breaking): the icon look
  is `variant="icon"`, with the tone's fixed icon. `busy` draws the Spinner (W0-09): before the word in the
  tag, in place of the icon in the icon look; `aria-busy` stays.
- Static: `ud-badge` is the neutral tag; `ud-badge-info`, `-success`, `-warning`, `-danger`,
  `-progress`, `-brand` and `-neutral` set the tone; `ud-badge-solid`; `ud-badge-icon` draws the tone's
  icon by `::before` with a CSS mask of lucide's own paths (ISC); `ud-badge-wrap`;
  `ud-badge[aria-busy="true"]` holds a `ud-spinner` (Δ-82, Δ-83).
- The icon colours read 3:1 on every surface a badge sits on, the words 4.5:1, all four quadrants
  (`tests/contrast.test.mjs`).

**Amends:** ban 12 (a badge is a 4px tag, not a genuine pill) (Δ-105).

### D-73 · A pending button keeps focus · `APPROVED` Kaleb, 2026-12-13 · amends AGENTS.md rule 3's wording

Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

**No owner words:** roadmap spec 2. A pending Button hides its label, shows a Spinner after
`--motion-delay-indicator`, keeps its width and `aria-busy`, and keeps focus: `aria-disabled="true"`
instead of `disabled`, with clicks and Enter ignored while pending. Amends AGENTS.md rule 3 ("disables
it") and DESIGN.md "Feedback primitives"; D-39 stays. Built in slice 4.

**Built (slice 4, W1-21):** `Button` and `IconButton` with `pending`: the label goes transparent (its box
keeps the width), a Spinner fades in after `--motion-delay-indicator`, `aria-busy="true"` and
`aria-disabled="true"` are set and the `disabled` attribute is not, so focus stays on the button. A click,
Enter, Space or a form submit from it does nothing while pending, and the hover and press steps are
withheld. A button both `disabled` and `pending` stays disabled. Static: `ud-btn[aria-busy="true"]` hides
the label, draws the ring after the same delay and ignores the pointer (Δ-79). DESIGN.md "Feedback
primitives" says so; AGENTS.md rule 3's wording is left for the docs slice.

**Docs (slice 5, W1-27):** AGENTS.md rule 3 now reads that `pending` sets `aria-busy` and
`aria-disabled="true"`, not `disabled`, so focus stays, and ignores clicks, Enter, Space and form submit
until it settles (Δ-90).

### D-74 · Static batch 1's new patterns · `APPROVED` Kaleb, 2026-12-13

Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

**No owner words:** roadmap spec 22. `ud-search`, `ud-progress`, `ud-steps`, `ud-pagination` and
`ud-disclosure`, CSS only, whose React twins come in wave 3. A cut line: if slice 5 does not build them,
this entry is withdrawn, not left open.

**Built (slice 5, W1-25):** all five, in `css/components.css`, with their markup in each comment.
- `ud-search`: a `role="search"` form around one `ud-input` of `type="search"`; the form draws lucide's
  search icon in `--muted-foreground` inside the field, and the field's text starts after it. The field
  keeps its own height, border and focus ring.
- `ud-progress` and `ud-progress-indicator`: a `role="progressbar"` with `aria-valuetext`, the value in
  words beside it; a 6px pill track in `--border` and a fill in `--interactive-selected-border`, the
  Slider's roles, so the fill reads 3:1 on its track and on the page, a card in the panel and muted
  (`tests/contrast.test.mjs`). The fill's width moves on `--motion-duration-standard`.
- `ud-steps`: an ordered list, the current step `aria-current="step"`. Each step's mark is the tag
  shape (`--badge-height`, `--badge-radius`, the neutral tone) with its number; the current one is ink
  with the page colour as its figure and a 600 label; a done step (any step before the current one)
  shows lucide's check in ink in place of its number. No lines join the steps.
- `ud-pagination`, `ud-pagination-prev`, `ud-pagination-next`: a `<nav>` of links, each
  `--control-height` high and at least as wide (a touch target on a phone); the current page
  `aria-current="page"` on `--interactive-selected` with its border inset and a 600 figure, never the
  accent (spec 22); the ends draw lucide's chevrons; an end with nowhere to go is `aria-disabled="true"`
  with no `href`, and only a link with an address hovers, presses or takes focus.
- `ud-disclosure`: a `<details>` and its `<summary>`, a touch target high, 600, with the canvas ladder's
  hover and press and a focus ring; lucide's chevron-down turns from pointing right to down on
  `--motion-duration-fast`. Several in a row separate by space, never by lines (D-70).

The icons are lucide's own paths as CSS masks, held equal to lucide-react by
`tests/component-css.test.mjs`. Each has a workbench page (Δ-88) and a place in the static catalog
(Δ-89). Planner's reading: these are classes a generated page uses before React twins exist, so they
follow the shipped roles and add none.

**Amended by Δ-145 (Kaleb, 2026-12-12: "Previous, Page 5 of 12, Next (Recommended)"):** `ud-pagination`
is one line on a phone, "Précédent", "Page 5 sur 12" (`ud-pagination-page`), "Suivant", and the numbers
on a desk, with the page line as what a screen reader hears on a phone. Its React twin keeps the same
markup in wave 3. `APPROVED`.

### D-75 · Labels on a row: one box for the status, show less · `APPROVED` Kaleb, 2026-12-13

Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

**Kaleb, 2026-12-12, browsing the job queue:** "i think there is too many labels here the DTF and
Embroidery part is what im not sure about maybe reduce to icon but you know too many labels isnt good",
and "in most cases we dont need all that information in front of us so thats also a possibility". Shown
options A to E (`_review/ech527/questions/labels/README.md`), he chose **"E. Show less (Recommended)"**. He
also said AI-built screens tend to show too much: prefer showing less.

**The standard (the labels README's proposed standard, which E applies; DESIGN.md "Labels on a row"):**

1. **A box** (the tag, `StatusBadge`'s default look, D-72) is the record's status, its one lifecycle
   state: at most one per row, card or peek header, never two side by side. A category, such as a
   decoration method or a garment type, never takes a box, even a neutral one.
2. **Icon and text in a tone** (`StatusBadge variant="icon"`) is an exception that needs action now, such
   as Overdue: at most one per row, with the tone's fixed icon. A date that is not late is plain text.
3. **Plain text, muted** is a stable fact: code, client, method, quantity, sizes, payment.
4. **An icon alone** is only a control with an accessible name, never the only carrier of a fact.

A list row shows what picks the next item: title, status, due or Overdue, owner. Everything else is in
the peek and the full record; search still finds by code and client. A field people split by every day
becomes a filter or a group heading. A table view keeps each field in its own column, in plain text,
with the status as the one box.

**Lead's readings (defaults, stated as such):** recorded as a decision (D-75), not a derived entry, since
it binds every product's list rows. The labels README's open questions take its recommendations: E, not
D; the job code leaves the row (the peek and the record keep it, search finds it); "Due today" stays
plain, so only a missed date stands out. Payment is a fact (the README lists it), so the record shows it
as plain text, not a toned box.

**Built (the showcase; no token, component API or static class changes):**

- The job queue (`showcase/src/pages/ops/OpsQueue.tsx`, `ops-queue.css`): each row shows the title, the due
  date or Overdue, the status tag and the owner. Where the list is 40rem or wider they share one line at
  `--row-height` (44; Δ-76's two-line row is gone there); narrower, the title takes the first line, then
  status, due and owner (70px with the avatar). Overdue is `StatusBadge variant="icon" tone="warning"`, no
  longer local markup. The method chips are gone from the row; a "Filter by method" select (All methods,
  Embroidery, DTF, Patch; a `NativeSelect` for now, wave 2 may move it to its pickers) sits beside the
  status filter (Δ-107). The peek already listed code, client, method, quantity, sizes, payment and owner.
- The project record (`OpsRecord.tsx`): its Details card shows Payment and Methods as plain text, where
  they were a toned tag and a tag per method; the status in its header is its one box.
- The production table (`OpsTable.tsx`): a missed date showed "Late" as a red word, colour alone; it is now
  the date plus `StatusBadge variant="icon" tone="warning"` "Overdue", in the table and its phone cards.
- `tests/e2e/wave1-answers.spec.ts` holds it: one box at most per queue row, no method word on a row, the method
  filter filters, Overdue is the icon look.

**Checked and left (not clear departures, or owned elsewhere):** the floor's "Next in queue" rows show the
code, garment, placement and quantity as muted text beside one status tag: the floor has no peek and the
operator preps from these rows. The task tool (D-65, `APPROVED`) marks an overdue date with a Clock icon
in its own overdue colour, not the warning tone's TriangleAlert, and its owner mark is an initial with an
accessible name; D-65 owns both, so a change is a question for Kaleb, not a fix here. (Since Δ-143 the
floor's rows are Shop Floor's phone press screen at the normal density; the reading on them stands.)

### Derived from the 2026-12-12 answers

- **Δ-106 · A product's default density, on `<html>` or on one dense screen.** `APPROVED` (D-11 amended;
  lead's reading, a default stated as such; amends D-70). `data-density` on `<html>` is the person's
  explicit choice or a floor product's pin (no pin since Δ-142), and it always wins. While `<html>` has none, the product's own
  density applies: `data-density-default="compact"` on `<html>` for the whole app, or on the root of a
  named dense screen. `tokens/conditions.tokens.json` marks the compact group `"product-default": true`
  and `scripts/build.mjs` adds two selectors to its block, in both stylesheets:
  `:root[data-design="operations"][data-density-default="compact"]:not([data-density])` and
  `:root[data-design="operations"]:not([data-density]) [data-density-default="compact"]` (`:root…` alone
  in the operations-only file); the documentation root `.design-operations` gets none. Compact is the
  one product default; presentation reads none. The `use-appearance` hook's `density` is `auto` until
  the person chooses (stored as such), then `default` or `compact`; `defaultDensity` (`default` or
  `compact`) is the product's whole-app density and writes `data-density-default`; `resolvedDensity` is
  what applies outside a compact screen; `setDensity("auto")` hands the choice back; `applyAppearance`
  and `appearanceScript` write the same. The Appearance example offers Automatique first when the product
  passes `compactScreens`, and says which screens it keeps compact. The showcase's production table pane
  carries the attribute, so it opens at 36px on a mouse until a density is chosen; the toolbar's Density
  control gains Standard (an explicit 44, `data-density="default"`) beside Product default (none),
  Compact and Floor. Breaking only against unreleased v4.0.0: `AppearanceDensity` gains `auto`.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-107 · The queue's filters move into a sheet below lg.** `APPROVED` (D-75; ban 30). With the method
  filter the toolbar no longer fits one row between 768 and 1024px (the title went to 0px at 768). From lg
  both selects sit in the toolbar; below lg a ghost "Filters" button (its count when any is on) opens a
  right sheet with both, labelled, as the production table moves its view options. On a phone the search
  and the button share the second row, where the status select used to be.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

The next derived ID is Δ-108.

### Derived from the remaining 2026-12-12 answers

Recorded 2026-12-13. Round 28 had already taken Δ-108 to Δ-141, so these continue at Δ-142.

- **Δ-142 · The floor density is removed.** `APPROVED` (Kaleb, 2026-12-12: "Yep remove floor"; amends
  D-69, D-70, Δ-64, Δ-70 and Δ-106). `tokens/conditions.tokens.json` loses `density-floor`,
  `density-floor-fine` and `density-floor-coarse`: the 56px rows (60 on touch), the 40px controls on a
  mouse from md (52 on touch, 48 compact, 48px targets), the 56px toolbar, the 20px padding and the 16px
  body. `dist/tokens.css` and `dist/tokens-functional.css` have no `[data-density="floor"]` block, and
  the compact and `default` blocks now carry `--row-height` and `--cell-padding-y` only. The fallback: a
  value no group names selects nothing, so a page that still sets `data-density="floor"` gets the
  operations profile's own values (44px rows, 32px controls on a mouse from md, 44px on touch and below
  768px). `use-appearance` (`applyAppearance`) and `appearanceScript()` no longer leave a floor in
  place: they remove it while the person's density is `auto` and write the choice otherwise (lead's
  reading: replace, since nothing may pin a density now). The showcase's Density control and the
  workbench lose Floor, and `?density=floor` opens on Product default (lead's reading). The table, menu
  and picker workbench pages lose their Floor examples; the overlay nesting fixture's region and the
  toast and region tests use `compact` or `default` where they used the floor. Every registry, CSS and
  token comment that gave a floor value is rewritten; DESIGN.md loses the floor column of its control
  table, its rows, ban 20's 40px and ban 33's example. Breaking only against unreleased v4.0.0
  (`CHANGELOG.md` "Unreleased: v4.0.0", Breaking).
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-143 · Shop Floor: operations at the normal density, phone first.** `APPROVED` (Kaleb, 2026-12-12:
  "operations keep regular density but its for mobile so take that in context"; later, as the lead
  relayed it, Shop Floor is rebuilt from a prompt once the reskin is far enough along, and this
  repository documents only what it needs). The showcase's `ops-floor` page drops `data-density="floor"`
  from its AppShell, its phone Sheet and its Drawer, and the badge override that held the floor's body
  size; its label is "Shop Floor, phone press screen" and its address stays `?page=ops-floor` (lead's
  reading: "floor" there names the product). `CHANGELOG.md` gives Shop Floor its own section: no
  `data-density`, the local overrides for the floor's sizes dropped and not replaced, phone first. Lead's
  reading: "for mobile" is the 44px touch targets operations already has on touch and below 768px, so no
  new token or density.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-144 · GlobalVision: the Appearance setting owns theme and density; next-themes goes.** `APPROVED`
  (Kaleb, 2026-12-12: "New Appearance setting (Recommended)"). A consumer note only; nothing in
  GlobalVision is edited from here. Read in its tree (read only): `components/theme-provider.tsx` wraps
  next-themes, `app/[lang]/layout.tsx` renders `ThemeProvider attribute="data-theme"
  defaultTheme="system" enableSystem disableTransitionOnChange`, and `components/mode-toggle.tsx` and
  `components/ui/sonner.tsx` call its `useTheme`. `CHANGELOG.md` v4.0.0 For GlobalVision gives the
  steps, after `globalvision-migration-plan.md` section 4: the provider swap (one client provider calls
  `useAppearance()` once and shares it by context, since each call keeps its own state), the storage key
  (next-themes' `"theme"` carried over once into `"ud-appearance"`, or a server value passed as
  `initial`), and `appearanceScript("ud-appearance")` in `<head>` in place of next-themes' script,
  `suppressHydrationWarning` kept. Lead's reading, a default stated as such: the carried-over density is
  `"auto"`, not the plan's `"default"`, so a person who never chose a density keeps the production
  table's compact default (Δ-106).
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-145 · `ud-pagination` on a phone: one line.** `APPROVED` (Kaleb, 2026-12-12: "Previous, Page 5 of 12,
  Next (Recommended)"; amends D-74). A new `ud-pagination-page` span, "Page 5 sur 12", sits before the
  last link. Under 768px a nav that holds it is one line (`flex-wrap: nowrap`, the ends at the edges),
  and its numbered links and gaps are `display: none`; from 768px the page line is `display: none` and
  the numbers show. Lead's readings, defaults stated as such: the page line is markup the page writes,
  since CSS cannot count pages; the numbers hide only in a nav that has the line (`:has()`), so an older
  nav keeps its numbers at every width; "a phone" is a width under 768px, not a pointer, so a tablet keeps
  the numbers; the line carries no `aria-current`: on a phone its words are what a screen reader hears,
  and the hidden current number is out of the tree, so the two are never heard together. Shown in
  `examples/static-catalog.html` and on the Pagination workbench page (which adds a "No page line" row);
  held by `tests/component-css.test.mjs` and `tests/e2e/static-catalog.spec.ts`. The React `Pagination`
  is wave 3's, with the same markup.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-146 · MetricCard: a word only a screen reader hears.** `APPROVED` (Kaleb, 2026-12-12: "Arrow plus
  hidden word (Recommended)"; amends D-71 and Δ-77). Before the change, a `sr-only` span
  (`data-slot="metric-card-trend"`) says "hausse", "baisse" or "stable", in English "up", "down" or "no
  change"; the arrow stays `aria-hidden`, the colour and the sign do not move. Lead's readings: the flat
  word, which his answer does not name; the word follows the arrow (`trend`), not the tone, so fewer
  reprints is a positive change and still "baisse"; MetricCard had no words before, so it takes Alert's
  and CopyButton's rule (the nearest `lang`, French first, a `lang` prop and a `words` override), which
  makes it a client component (`"use client"`) that renders the French word until it has mounted. No
  static twin of MetricCard exists (its workbench page says no `ud-*` class ships for it), so none is
  changed. Held by `tests/components/cards-and-tables.test.tsx` and `tests/e2e/workbench-card.spec.ts`.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

The next derived ID is Δ-147.

## Round 28 - 2026-12-12 (wave 2, overlays)

**Numbers:** round 27 took D-75 (labels), so every D of `wave-2-plan.md` moves up one: the plan's
D-75 is D-76, D-76 is D-77, D-77 is D-78, D-78 is D-79, D-79 is D-80, D-80 is D-81, D-81 is D-82, D-82
is D-83, D-83 is D-84 and D-84 is D-85. Derived entries start at Δ-108 (round 27 ended there), not the
plan's Δ-106.

**Evidence:** wave 2 of `docs/research/2026-12-components/roadmap.md` section 5 (ECH-527, v4.1.0),
built on the branch `feat/v4-waves` on top of v4.0.0 (round 27), unreleased. The plan:
`docs/research/2026-12-components/wave-2-plan.md`, five slices (W2-01 to W2-38). The library spike:
`docs/research/2026-12-components/base-ui-spike.md`.

**Kaleb's answers, 2026-12-11, in the question dialog:** on the library (roadmap Q1) "Look first, then
Base UI (Recommended)" (D-76); on undo (Q3) "Apply now, 8s Annuler toast (Recommended)" (D-77); on rows
that hold controls (Q2) "Title opens, controls work (Recommended)" (wave 3's ListRow; the menus and
pickers here work inside a row without opening it, D-85). "Lead's reading" marks where the workflow lead
read an answer; "planner's reading" marks the plan's own; "slice's reading" marks a default a build slice
took. Each is a default stated as such.

**Status:** every entry in this round is `PROPOSED`, pending Kaleb's approval of the built pages in the
browser, both themes and 375px. Nothing here is released. An entry whose slice has not run yet says so.

**Approved, 2026-12-13:** Kaleb approved waves 0, 1 and 2 in the question dialog: "Approuve all", then,
asked which lists it covers, "Waves 0, 1 and 2". Every entry in this round is now `APPROVED`, as built
(`wave-2-approval.md`, its questions 119 to 131 as built), but one: Δ-116, `showcase/static-product.html`,
stays `PROPOSED`, since his answer to question 132 was "Build it in wave 4 (Recommended)". The fixes of
wave 2's open issues (Δ-182 to Δ-191, after round 29) were not shown to him and stay `PROPOSED`.
Releasing v4.1.0 still waits for his separate go.

**Amended from round 27 (Δ-142, recorded 2026-12-13; Kaleb: "Yep remove floor"):** the floor density is
gone. Where an entry below names the floor (D-78's items and D-79's options "40 on the floor", D-81's
floor sheet, Δ-109 and Δ-141's 48px step toast, Δ-128's floor step notice, a popup opened "from a
floor"), read the normal operations values: 32 on a mouse from md, 44 on touch and below 768px. The
press screen keeps its Drawer, its toast and its step flow at that density (Δ-143). The entries stay as
recorded.

### D-76 · Base UI carries new overlays · `APPROVED` Kaleb, 2026-12-13

Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

**Kaleb, Q1:** "Look first, then Base UI (Recommended)". The look shipped first (v4.0.0, on Radix); new
menus, pickers and drawers are built on Base UI from v4.1.0; everything else moves in v5.0.0.

**Rule (planner's reading, from the spike):**

- `@base-ui/react` `~1.9.0` (renamed from `@base-ui-components/react`), a devDependency beside the Radix
  packages; each Base UI item lists `@base-ui/react@~1.9.0` in its `dependencies`. Not in `core` in
  v4.1.0, as the gallery is not; `scripts/test-registry.mjs` asserts `core` holds neither
  `@base-ui/react` nor `sonner`. Dialog, Sheet, Select and Tooltip stay on Radix until v5.0.0.
- The wrapper rule, built once in `use-overlay` (a hook item in `core`, no Base UI import): portal into
  the host (the `OverlayHostContext` that `DialogContent` and `SheetContent` provide, else the nearest
  `[role=dialog]` or `[role=alertdialog]` above a hidden anchor, skipping dialogs inside a Base UI
  portal; a `container` prop overrides both); `positionMethod="fixed"` on every positioner; a
  capture-phase Escape guard that prevents Escape while the popup has `data-open`, skipping IME
  composition, so the first Escape closes the popup and not the dialog under it; no transform on an open
  dialog (`DialogContent` centred with `inset-0 m-auto h-fit`, spike 3.5).
- `render`, not `asChild`, on every Base UI part; `data-slot` on every part; state classes in the bracket
  pair (`data-[state=open]:x data-[popup-open]:x`).

**Cost (W2-01), measured 2026-12-12 on the installed packages.** The spike's method used esbuild, which is
not installed here, so these come from a Vite 8 library build (Rolldown): production, minified, ESM, React
and React DOM external, gzip level 9, 1 KB = 1,024 bytes, the registry files with their `cn` helper.

| Set | Minified | Gzip |
|---|---|---|
| A, today: the registry's Dialog, Sheet, Select and Tooltip | 175.9 KB | 48.1 KB |
| B: A plus Base UI Menu and Combobox (every part) and the registry Popover | 464.7 KB | 125.7 KB (+77.6) |
| B plus the sonner Toaster | 504.3 KB | 135.6 KB (+87.5) |
| The registry Popover alone, with `use-overlay` and `cn` | 184.4 KB | 51.4 KB |
| sonner's Toaster alone | 39.9 KB | 10.3 KB |
| `cn` alone (clsx and tailwind-merge), in every set | 40.3 KB | 10.1 KB |

The spike measured +73.7 KB for wave 2's set with esbuild; this build measures +77.6 for B. The sets
differ in two ways: B takes Menu's and Combobox's every part (slice 2's wrappers do not exist yet), and
the registry files carry `cn`. Slice 2 measures its wrappers again. Toaster adds 9.9 KB on top of B.

**Built, slice 1 (W2-01, W2-04, W2-05, W2-08, W2-09):** the packages; `use-overlay`; `DialogContent` and
`SheetContent` as hosts with a toast slot; the Popover as the first wrapper; the overlay nesting fixture
`showcase/fixtures.html?fixture=overlay-nesting&host=dialog|sheet|none&widget=popover` and its checks
(the spike's section 14 steps 1 to 7, the WebKit repeats of section 13, reduced motion, the dialog's box
at the spike's five sizes) in Chromium, Firefox and WebKit at 1280 and at 375 with touch.

**Slice's reading:** Playwright refuses `test.use({ browserName })` inside a `describe` ("it forces a new
worker"), so the checks live in `tests/e2e/overlay-nesting.ts` and run from one file per engine,
`tests/e2e/overlay-nesting-chromium.spec.ts`, `-firefox` and `-webkit`, each setting the engine at its
top. `playwright.config.ts` is unchanged. A touch drag that scrolls the popup is driven in Chromium only
(through the protocol); WebKit and Firefox at 375 annotate the step "not measured" (spike section 13).

**Open, not hidden:** a WebKit tap on a combobox option at 375 does not select (spike section 13). Slice 2
keeps it as `test.fixme`; a real iPhone decides.

### D-77 · Undo: apply now, an 8 second toast, Ctrl+Z after · `APPROVED` Kaleb, 2026-12-13

Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

**Kaleb, Q3:** "Apply now, 8s Annuler toast (Recommended)". The change saves at once, a toast offers
Annuler for 8 seconds, Ctrl+Z still undoes after the toast closes. Ticking a task keeps its 3 second
hold; deletes, invoices and money still confirm first (D-81).

**Rule (planner's reading):** the Toaster on sonner; `--undo-window` 8s and `--toast-duration` 5s (success
and info; an error that needs action stays until closed); toasts stack below modals and go inline inside
one (the host's toast slot). Amends D-65 departure 8: `--task-undo-window`'s 3s hold stays, for ticks in
task lists only (planner's reading of "if the undo window becomes system-wide").

**Built, slice 1 (W2-03):** `--undo-window: 8s` and `--toast-duration: 5s` (a new `motion.hold` group in
`tokens/udesign.tokens.json`; neither collapses under reduced motion, held by
`tests/token-contract.test.mjs`); the toast slot in `DialogContent` and `SheetContent` (W2-05).

**Built, slice 3 (W2-19, W2-24):**

- `toaster` (`registry/new-york/ui/toaster.tsx`), not in `core` (it adds `sonner`), wraps sonner once.
  `<Toaster />` goes once in the app root; the calls are `toast()`, `toast.success`, `toast.info`,
  `toast.warning`, `toast.error`, `toast.dismiss` and `toast.undo(title, onUndo, { id, label,
  description, hold, onCommit, from, lang, words })`. Bottom end, 16px from the edges plus the safe
  area, 340 wide (the screen minus 32 below 600px), 3 visible, at `--z-toast`, a polite region named
  "Notifications". A toast is `--popover` with `--overlay-border`, `--shadow-3` and `--radius-lg`; the
  tone's icon is Badge B's (one per tone) with its word for a screen reader; at most one ghost action and
  a ghost close; never the accent. The undo action shows a "Ctrl Z" keycap hint on a fine pointer only.
- Time, read from the tokens as each toast opens: success and info `--toast-duration` (5s), undo
  `--undo-window` (8s); an error stays until closed. Every timer waits while the pointer or the focus is
  in the toasts (Δ-126).
- `undo-core.ts`, a file of the toaster item with no React, so slice 4's static twin can share it: the
  document's undo stack, 20 entries, newest first. Ctrl or Cmd+Z undoes the newest entry while its toast
  is open and after it closed; it is left alone when the event was already handled, during IME
  composition, with Shift or Alt, and in an input, a textarea, a select or a contenteditable, so a field
  keeps its own undo. While a menu or a picker is open its popup keeps its keys (Δ-121), so Ctrl+Z waits
  until it has closed. An undo shows "Annulé" / "Undone"; a failed one shows a danger toast that stays,
  "Impossible d'annuler" / "Couldn't undo". No redo.
- `hold: true` is a tick's hold (D-65 departure 8, kept for task lists): the window is
  `--task-undo-window` (3s in the task scenario) with the countdown bar, the change is sent by
  `onCommit` when the window ends, and an undo inside it sends nothing. A `toast.undo` with the id of an
  open one replaces it and starts the window again, so a run of ticks stays one toast.
- While a Dialog, a Sheet or a Drawer is open the page is inert, so the Toaster moves into that host's
  toast slot (`use-overlay`) and its toasts stay reachable.
- The words follow `<html lang>`, or the `lang` of the element the change came from (`from`); every word
  is also a prop.
- The ops pages use it (W2-24): the job queue's and the table's Archive; the table's bulk Move and
  Assign and its row menu, where Ctrl+Z puts every row of the change back; the record's status, owner
  and Archive; the floor's Step done. The task tool's ticks use `hold` (the 3s bar, "Annuler" in
  French), and its own toast is gone.
- Workbench page `?component=toaster`; fixture `fixtures.html?fixture=toasts`; tests
  `tests/components/undo-core.test.ts`, `tests/components/toast-and-confirm.test.tsx`,
  `tests/e2e/overlays-slice3.spec.ts` and `tests/e2e/ops-actions.spec.ts`.

### D-78 · Popover, Menu, ContextMenu and Kbd join the registry · `APPROVED` Kaleb, 2026-12-13

Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

Roadmap specs 4 and 14 (planner's reading): Popover for content that is not a list (a short form, a
preview), non-modal, never a menu; Menu and ContextMenu with no inputs (a list that needs a search is a
Picker), destructive items last after a separator, a context menu never the only path, no accent; Kbd a
keycap on `--muted` with its own `--kbd-border`.

**Built, slice 1 (W2-08):** `popover` (`registry/new-york/ui/popover.tsx`): `Popover`, `PopoverTrigger`,
`PopoverContent`, `PopoverTitle`, `PopoverDescription`. Base UI, non-modal, `positionMethod="fixed"`,
4px from the trigger, flips before it clips, `max-h-[var(--available-height)]`, `--popover` with 6px
inner padding, `--overlay-border`, `--radius-lg`, `--shadow-3`, `--z-popover`, the panel's hover and
pressed steps inside it; opens on `fast` with the enter easing, opacity and 4px from the side it opens
on, closes on `fast` with the exit easing. Not in `core`. Workbench page `?component=popover`, with the
trigger's states and the open popover on the canvas, as a short form, on a card in the panel, inside a
Dialog, inside a Sheet and at 375px.

**Built, slice 2 (W2-10 to W2-12):**

- `kbd` (`registry/new-york/ui/kbd.tsx`), in `core`: `Kbd` and `KbdGroup` (`keys="mod+z"`, keycaps 4px
  apart, no "+"). 20px high, 12/16 at 500 with tabular figures, `--radius-sm`, `--muted` with
  `--kbd-border`, `aria-hidden` (the words beside it carry the meaning). A Mac shows symbols (⌘ ⇧ ⌥ ↩);
  every other platform shows words, French after `<html lang>`: Ctrl, Alt, Maj, Entrée, Échap. A letter
  shows as a capital. The platform is read after hydration (the server renders the words). Static twin
  `ud-kbd` and `ud-kbd-group` in `css/components.css` (part of Δ-114). The job queue's shortcut hint
  uses it.
- `menu` (`menu.tsx`): Base UI Menu, modal, `loopFocus`. `Menu`, `MenuTrigger` (compose a Button with
  `render`), `MenuContent`, `MenuItem` (`icon`, `description`, `shortcut` as a trailing Kbd hidden on a
  touch screen, `variant="destructive"`), `MenuCheckboxItem`, `MenuRadioGroup`, `MenuRadioItem`,
  `MenuSub`, `MenuSubTrigger`, `MenuSubContent`, `MenuGroup`, `MenuLabel`, `MenuSeparator`. Items at
  `--control-height` (32 on a mouse, 44 on touch and under 768px, 40 on the floor), the panel's hover and
  pressed steps (the popup re-points `--interactive-hover` and `--interactive-pressed`), no accent, no
  input. The destructive item is last, after a separator, in the danger tone's words.
- `context-menu` (`context-menu.tsx`): Base UI ContextMenu with the Menu's popup and parts. It opens on a
  right click, Shift+F10, the menu key (the trigger dispatches the same `contextmenu` at the focused
  row) and a long press (500ms). It opens at the pointer, or at the row for the keys; closing puts the
  focus back on the control it opened from. A page names the ticked rows in it (the production table:
  "3 jobs", "Move 3 jobs to").
- A press or a key inside any of these popups stops at the popup (Δ-121), so a menu inside a row never
  opens the row (Q2, "Title opens, controls work (Recommended)").
- Workbench pages `?component=kbd`, `?component=menu`, `?component=context-menu`; the nesting fixture's
  `widget=menu` and `widget=context-menu`, with a submenu, inside a Dialog and a Sheet.

**Built, slice 3 (W2-24):** the job queue's row ContextMenu that slice 2 left (Open, Move to, Assign to,
Copy link, Archive, then Delete after a separator); Archive and Delete on the production table's row
menu and its bulk bar (behind a "More actions" Menu, so the bar holds at 375); the record's "•••" Menu
in its header (Move to and Assign to submenus, Copy link with the toast "Link copied", Archive, then
Delete job). Archive applies with the undo toast (D-77); Delete asks first (D-81) and is not undoable.
The task tool's own menu (`showcase/src/pages/task-tool/parts.tsx`) is the registry Menu now, its chips
kept as triggers through `render` and one-choice lists as radio items.

### D-79 · Combobox and Picker join the registry · `APPROVED` Kaleb, 2026-12-13

Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

Roadmap spec 5 (planner's reading): a Combobox for a field, a Picker for a value chosen from a list with
a search; a choice applies at once (optimistic), never through a confirm.

**Built, slice 2 (W2-13, W2-14):**

- `combobox` (`combobox.tsx`): the field form of Base UI Combobox, non-modal, for a field that suggests
  values while the person types. `ComboboxInput` renders the registry `Input` (`render={<Input />}`)
  with `role="combobox"` and a button that shows the list; `ComboboxContent` (the trigger's width),
  `ComboboxList`, `ComboboxItem`, `ComboboxEmpty`, `ComboboxGroup`, `ComboboxGroupLabel`.
- `picker` (`picker.tsx`): one `Picker` component on Base UI Combobox, modal, with the search inside the
  popup. Triggers `chip` (a row, a cell, a toolbar), `ghost` (a property in a peek) and `field` (a
  form). One choice or several (`multiple`): several show a count ("3 sélectionnées" / "3 selected"), a
  chip in a toolbar shows its label first. Flat or grouped options; the chosen options first, and the
  list never reorders while it is open; a create row only with `onCreate`; `loading` shows a spinner
  after `--motion-delay-indicator`; nothing found says "Aucun résultat pour « … »" / "No results for
  “…”"; `mixed` marks what some ticked rows have. A choice applies at once: `onValueChange` may return a
  promise, the trigger shows the new value while it saves, and a refusal puts the old value back with
  a danger mark and "Non enregistré : la valeur est revenue." (Q3, "Apply now, 8s Annuler toast
  (Recommended)"; the Annuler toast comes with slice 3). The words follow `<html lang>` as the gallery's
  do, and every word is also a prop (`words`).
- On a touch screen the popup takes the focus, not its search, so the phone keyboard does not cover the
  sheet; closing puts the focus back on the trigger (Δ-123).
- Workbench pages `?component=combobox` and `?component=picker`; the nesting fixture's
  `widget=combobox`, `widget=picker` and a Picker inside a Popover, inside a Dialog and a Sheet.
- Open, not hidden (spike section 13): in WebKit at 375 with touch a tap on a Combobox option does not
  pick it. The check stays in the suite as `test.fixme` for the Combobox and the Picker; a real iPhone
  decides.

### D-80 · Phones get menus and pickers at the bottom; the Drawer joins · `APPROVED` Kaleb, 2026-12-13

Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

Planner's reading: below 768px a Menu, a ContextMenu and a Picker open as a sheet on the bottom edge;
Popover and Tooltip stay anchored; D-36 keeps the nav in a left Sheet. The Drawer (Base UI) joins with
swipe to close. The Drawer is slice 3 (W2-22).

**Built, slice 2 (W2-15): the pinned popup is kept, not a Drawer.** Below 768px the same Base UI popup of
the Menu, the ContextMenu and the Picker opens at the bottom edge: the wrapper's phone classes pin the
positioner (`overlayPhoneSheet` in `use-overlay`: fixed, full width, bottom 0, no transform, at most
70svh), the popup takes `--radius-lg` on its top corners, a grab handle and the bottom safe area, and a
backdrop shows behind it. Items are 44px there. It passed the nesting checks in Chromium, Firefox and
WebKit at 375 with touch, and the 375 fit, long press and 44px checks in
`tests/e2e/menus-and-pickers.spec.ts`. Two things were fixed on the way (Δ-122): lifting the finger after
a long press no longer presses the item or the backdrop under it. Open: in Firefox's touch emulation a
tap on the Picker's backdrop does not close it (Base UI closes a combobox on touch only on an
"intentional" press); Chromium and WebKit close it, and so does the Menu's backdrop in Firefox. A real
Firefox for Android decides; the check is a `test.fixme` that names it.

**Built, slice 3 (W2-22): the Drawer.** `drawer` (`drawer.tsx`) on Base UI's Drawer, bottom only, not in
`core`: `Drawer`, `DrawerTrigger`, `DrawerContent`, `DrawerHeader`, `DrawerTitle`, `DrawerDescription`,
`DrawerFooter`, `DrawerClose` (an outline Button). A swipe down closes it, as do Escape and a press on
the backdrop; `snapPoints` lets it rest part way (built and tested: 0.5, then a drag up to 1); a focused
field stays above the software keyboard (Base UI's `VirtualKeyboardProvider`). At most 85svh, full width
on a phone and at most 640 above, top corners `--radius-lg`, `--surface-raised` with `--shadow-3`, a
grab handle, at `--z-modal`. It moves by its top offset, never a transform, so nothing opened inside it
is clipped, and it is an overlay host with a toast slot. Inside it, the nesting checks (host `drawer`)
pass for the Menu, the Picker and Radix's Select and Tooltip in Chromium, Firefox and WebKit at 1280 and
at 375 with touch, so no "NativeSelect only, no tooltip" rule is needed (Δ-129). A Radix layer open
inside it takes the first Escape; the drawer closes on the next one, as a Dialog does. The shop floor's
"Report a problem" opens in it (W2-24). Workbench page `?component=drawer`.

### D-81 · ConfirmDialog; Dialog and Sheet motion, sizes, open-edge corners · `APPROVED` Kaleb, 2026-12-13

Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

Planner's reading: confirm tiers; no transform on an open dialog; keyframes without a `forwards` fill;
deletes, invoices, money and anything sent outside the app confirm here and never go on the undo stack.
The centring part is built in slice 1 (W2-05, D-76).

**Built, slice 3 (W2-20, W2-21):**

- `confirm-dialog` (`confirm-dialog.tsx`), in `core`, on the Radix Dialog: `role="alertdialog"`, a press
  outside does nothing, the title a statement ("Supprimer 3 commandes") that the confirm label repeats.
  The confirm is `destructive`, or `secondary` with `tone="trash"`, with `pending`, never the accent;
  Cancel is outline and takes the focus, so Enter on open does nothing it cannot take back. `onConfirm`
  may return a promise: while it runs the confirm is pending and the dialog holds (Escape and Cancel
  wait, D-40); it closes when the promise resolves; when it rejects it stays open with the error in an
  inline danger Alert ("L'action a échoué" / "The action failed") and the confirm can be pressed again.
  Width `sm` (320) by default. `finalFocus` names where the focus goes once it closes, for a confirm
  opened from a menu item that is gone by then (Δ-130). Words follow `<html lang>`; every word is a prop.
- Dialog: enters on `standard` (opacity, and the `scale` property from 0.98) and leaves on `fast`; the
  backdrop fades with it. Sheet: slides from its edge on `standard` (the `translate` property, from
  `--sheet-enter-from`) and leaves on `fast`. The keyframes (`css/registry.css`: `ud-overlay-in/out`,
  `ud-dialog-in/out`, `ud-sheet-in/out`) keep no `forwards` fill, so the open dialog or sheet carries no
  transform and Radix's Presence waits for the leaving animation; under reduced motion both are 0ms and
  it still unmounts.
- Dialog sizes `sm` 320, `md` 480 (the default), `lg` 640 (Δ-125).
- A bottom sheet rounds its top corners and a top sheet its bottom ones at `--radius-lg`; side sheets stay
  square, flush with the screen's edge. This fixes the floor sheet's radius of 0.
- Workbench pages `?component=confirm-dialog`, `?component=dialog` and `?component=sheet`; fixture
  `fixtures.html?fixture=dialogs`.

### D-82 · `--motion-delay-tooltip` (400ms) and the Tooltip shortcut · `APPROVED` Kaleb, 2026-12-13

Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

AGENTS.md rule 4: a new intent, so it needs Kaleb. Planner's reading: Tooltip opens after 400ms, a delay
that never collapses under reduced motion, like `--motion-delay-indicator`; IconButton names itself.

**Built, slice 1 (W2-03):** the token, `--motion-delay-tooltip: 400ms` (`motion.delay.tooltip`,
`MOTION_DELAY_VAR` in `scripts/build.mjs`), published in `docs/motion-contract.md` and held out of the
reduced-motion block by `tests/token-contract.test.mjs`.

**Built, slice 3 (W2-23):** `tooltip.tsx` reads the delay once from `--motion-delay-tooltip` (400 if it
cannot), opens at once on keyboard focus, and keeps Radix's 300ms skip between neighbours. Never on
touch: a tap is a press, which closes it, so the focus it gives the trigger does not open it (tested at
375). `<Tooltip shortcut="mod+k">` shows the keys as a `KbdGroup` after the label and writes
`aria-keyshortcuts` on the trigger ("Control+K Meta+K"). A Tooltip with no `TooltipProvider` above
brings its own (slice's reading: one tooltip on a page should not need the app wrapped first).
Workbench page `?component=tooltip`.

**Left for the next slice:** IconButton naming itself in a tooltip by default (with `tooltip={false}` to
opt out), the brief's first cut line. A focused IconButton would open its tooltip at once, so every
spec and baseline that focuses one needs checking; that is more than the time left in this slice.

**Built, slice 5 (W2-23's cut line).** IconButton names itself in a Tooltip by default: its `label`
shows after the 400ms delay on hover and at once on keyboard focus, never on touch; `shortcut` passes
to the Tooltip (the keys and `aria-keyshortcuts`); `tooltip={false}` gives the bare button, for a
place that already shows the words or has its own Tooltip (the Tooltip page's own triggers use it).
Slice's readings: the tooltip's content is mounted only while it is open, so a page at rest holds the
same button it did before and no baseline that does not hover moves; a focus that is not
`:focus-visible` (a click, a tap) does not open it, so a pointer press never leaves a tooltip behind;
a disabled IconButton shows none (Chromium still sends it pointer moves, Firefox does not, and a press
on a disabled control must change nothing: `tests/e2e/press.spec.ts` caught it).
`icon-button` now installs `@udesign/tooltip`. Checked in `tests/components/slice5.test.tsx` and
`tests/e2e/wave2-finish.spec.ts` (hover, moving away, Tab, a touch tap, axe on the System page).

### D-83 · Static script modules · `APPROVED` Kaleb, 2026-12-13

Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

Planner's reading: `dist/ud-static.js`, a sibling of D-54's `ud-gallery.js`, on cores shared with the React
items; the Python helpers in `py/udstatic/`.

**Built, slice 4 (W2-25 to W2-29, W2-31, W2-32).** One script, `dist/ud-static.js`, built by
`scripts/build-static.mjs` (part of `npm run build`, after the gallery) from `js/static/*.ts`: a Vite
library build, a readable IIFE, not minified, ES2019, its banner the opening comment of
`js/static/index.ts`. 58 KB, 15.9 KB gzip. No React, no Swiper, no network; `dist/ud-gallery.js` stays its
own file. One module a part (`dialog`, `toast`, `choice-group`, `copy`, `checkbox`, `kbd`,
`product-tile`, and `html` for escaping), each exporting `markup()`; the script mounts every part on
`DOMContentLoaded` and gives `window.udStatic`: `mount(root)` (safe to call again: a part claims its
element once), `open(id)`, `close(id)`, `toast`, `toast.undo`, `undo()` and `markup.<part>()`.

- **Shared cores.** The script runs the React items' own cores, so the twins cannot drift:
  `choice-group-core.ts` (new: the column ranges, the width a group asks for, the keys it handles; the
  React `ChoiceGroup` now imports it, same API, same markup, and the `choice-group-matrix` baseline did
  not move), `copy-core.ts` (new, with the new `copy-button` item) and slice 3's `undo-core.ts`
  (unchanged). The Kbd words are copied into `js/static/kbd.ts`, since `kbd.tsx` imports React;
  `tests/components/static-parts.test.tsx` holds the two tables equal.
- **Dialogs and sheets (W2-26).** A native `<dialog class="ud-dialog">` (`data-size` sm, md, lg) or
  `ud-sheet` (`data-side` right, left, bottom), opened modal by any `data-ud-open="id"` button; Escape
  arrives through `cancel`; a press on the backdrop closes it (read from the press landing on the dialog
  outside its box, since `closedby` is not in Safari); `data-ud-close` closes it; `data-ud-held` holds
  it (D-40); the focus returns to the opener. A confirm (`role="alertdialog"`, `data-ud-confirm`) is a
  `method="dialog"` form, Cancel first with `autofocus`, and ignores the backdrop; its confirm sends a
  cancelable `ud-confirm` event whose `detail.waitUntil(promise)` holds it while the action runs and
  shows the refusal in its `ud-alert`. The look is Dialog's, ConfirmDialog's and Sheet's: the sizes,
  corners, `--surface-raised`, `--shadow-3`, `--overlay-border`; `@starting-style` entrance on standard,
  exit on fast, nothing transformed at rest; `html:has(:modal)` stops the page scrolling.
- **Toasts (W2-27).** `ud-toast-region` (`role="status"`, in the page from the start, D-51). Each toast
  is a `popover="manual"` in the top layer where the browser has popovers, else a fixed list in the
  region. `udStatic.toast(title, {tone, description})` with `.success`, `.info`, `.warning`, `.error`
  and `.dismiss`; `udStatic.toast.undo(title, onUndo, {hold, onCommit})` on `undo-core.ts`: 8s
  (`--undo-window`), Ctrl or Cmd+Z after the toast closed, "Annulé" and "Impossible d'annuler" as in
  React; the tone icon is Badge B's. While a `ud-dialog` is open, toasts go into its `.ud-toast-slot`.
  At most three; timers wait on hover and focus. Words follow `<html lang>`.
- **ChoiceGroup and swatch (W2-28).** `ud-choice-group` with `data-variant` button, swatch (the colour
  through `--swatch`) and rows: one Tab stop, the arrows, Home and End, the keys stopped before a
  gallery sees them, a bubbling `change` event, and a hidden input with `name`.
- **Copy (W2-29).** `ud-copy`, the twin of the new `CopyButton`: see Δ-136.
- **Python (W2-31).** `py/udstatic/`, built whole (the cut line was not needed): see Δ-137.
- **Catalog (W2-32).** `examples/static-catalog.html` uses every part: see Δ-139. Its browser checks run
  in Chromium, Firefox and WebKit (`tests/e2e/static-batch2.ts`).

### D-84 · Ban 9 on static pages · `APPROVED` Kaleb, 2026-12-13

Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

Planner's reading: a native control wearing its `ud-*` twin (a checkbox with `ud-checkbox`) is allowed on a
static page.

**Built, slice 4 (W2-30).** DESIGN.md ban 9 now says it: on a static page, which has no `components/ui`,
a native control wearing its `ud-*` twin (`ud-checkbox` on a checkbox, `ud-native-select` around a
`<select>`) is allowed; a bare one is not, and a choice of a few is `ud-choice-group`, not native radios.
`ud-checkbox` is a native checkbox drawn as `Checkbox` is: `appearance: none`, a 44px target, its 20px box
in `::before` with the `--border-strong` edge (#8a8172 light, #7c705e dark, the D-63 and Δ-63 values),
the primary fill and the check or minus mask in `::after` when ticked or partly ticked, and the
disabled roles; `data-indeterminate="true"` starts it partly ticked (the script sets the property).
`ud-checkbox-field` is the label line around it. Forced colours paint the marks in CanvasText, GrayText
when disabled. The workbench Checkbox page has the static row, and MIRROR maps `checkbox` to both
classes.

**Amended by Δ-299 (Kaleb, 2026-12-19, in chat: "Ok for ticked checkboxes"):** a ticked or partly ticked
`ud-checkbox`, and the React `Checkbox` with it, fills with ink, `--foreground`, its check or minus in
`--background`, not the primary fill: a tick is a state repeated down a column or a list, and a repeated
element never carries the accent (D-09). It hovers to ink at 88% and presses to ink at 80%, mixed into the
page colour.

### D-85 · D-45 extended to Base UI's scroll lock · `APPROVED` Kaleb, 2026-12-13

Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

Planner's reading: Base UI's lock sets no custom property, so D-45's `@property` does not apply to it;
Menu, ContextMenu and Picker are modal, so the press that closes them never lands on the row under them
(Q2, "Title opens, controls work (Recommended)"); no page-wide `scrollbar-gutter` rule.

**Measured, slice 2 (W2-16):** one cycle (open, then Escape) in headless Chromium 1280x900 on the build
machine, three runs each, from the trace (`UpdateLayoutTree` element counts and durations):

| Page | Restyled in the cycle | Largest pass | Style, total | Largest style pass | Layout, total | Largest layout pass |
|---|---|---|---|---|---|---|
| `ops-queue`, operations, the status Picker, no page scroll | 199 to 207 elements | 38 | 4.8 to 7.8ms | 0.5 to 1.1ms | 0.8 to 1.9ms | 0.2 to 1.0ms |
| Menu workbench page, presentation light, 5413px tall, scrolled 600px, a classic 15px scrollbar | 3622 to 3631 elements | 1204 | 29 to 49ms | 9.1 to 12.0ms | 10.7 to 15.0ms | 3.5 to 4.6ms |

While open, Base UI sets `overflow: hidden` on `<body>` and `scrollbar-gutter: stable` inline on
`<html>`, and takes both off when it closes: the page keeps its scroll (600px) and nothing moves
sideways (the trigger stays at x 465 before, during and after). That inline style is Base UI's, for the
open popup only; no page-wide `scrollbar-gutter` rule was added. On the long presentation page the pass
that locks the scroll comes to 13 to 16.6ms of style and layout together (the first run passed 16ms), on
a fast machine; a slower one takes longer. **Question for Kaleb:** keep the menus and pickers modal on
long presentation pages (the closing press can never land on the page, Q2), or make them non-modal
there (no restyle of the page, but the closing press reaches what is under it)? Lead's reading until he
answers: keep them modal; the operations screens, where rows hold controls, cost under 2ms.
The measuring script and its raw output are listed in the slice 2 report, not kept in the repository.

### Derived in round 28, not asked

- **Δ-108 · The overlay edge, the z-order and the keycap's edge.** `APPROVED` (W2-03; planner's reading of
  roadmap spec 4, 11 and 14). New hook tokens: `--overlay-border` (presentation `var(--border)`;
  operations `transparent`, since its `--shadow-3` already draws a 1px ring, and the transparent border
  still draws in forced colours); `--z-sticky` 10, `--z-toast` 40, `--z-modal` 50, `--z-popover` 60,
  `--z-tooltip` 70 (a popover sits above a modal, toasts below it); `--kbd-border: var(--border)`, so a
  keycap keeps its edge where `--border-width` is 0. Dialog, Sheet, SelectContent and Tooltip take
  `--overlay-border` and their `--z-*` (W2-05): in operations their border colour turns transparent and
  the ring draws the edge, which changes no baseline (no baselined shot opens an overlay). No reader yet,
  each listed with its item in `scripts/test-registry.mjs`: `--kbd-border` (W2-10), `--z-toast` (W2-19),
  `--z-sticky` (the table's sticky header stacks inside its own scroll box at `z-index: 1`).
  Amended after the review (Δ-141): "nothing visible changes" held in operations light only. In
  operations dark the ring (#2b2722) is 1.21:1 on the dimmed page, where the old 1px `--border-color`
  (#474036) was 1.75:1, so a dialog and a picker opened in one lost their edge. Operations dark sets
  `--overlay-border: var(--border)` (`tokens/functional.tokens.json` `dark.hook`, a group
  `scripts/build.mjs` now writes into the operations dark blocks); light stays transparent.
  `tests/contrast.test.mjs` holds the edge at 1.5:1 or more on the dimmed page, `--popover` and
  `--surface-raised`.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-109 · A portalled overlay copies its region.** `APPROVED` (W2-04, W2-05; plan 2.4). The hidden anchor
  that finds the host also reads the nearest `data-scenario`, `data-density` and `data-density-default`
  above it (never `<html>`'s) and writes them on the Base UI positioner and on `DialogContent`,
  `SheetContent`, `SelectContent` and `TooltipContent`, so a popup opened from a floor or a compact
  screen keeps that density. Slice's reading: `data-density-default` (Δ-106) is copied too, so a compact
  screen's popups stay compact.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-110 · Button writes `data-variant` and `data-size`.** `APPROVED` (W2-06; spike 8). Base UI
  composition overwrites the inner `data-slot`, so a Button rendered by a trigger reads
  `data-slot="popover-trigger"`. Button (and IconButton through it) writes its variant and size, and
  style rules key on those; `tests/workbench/force-states.test.ts`'s fixtures move from
  `[data-slot="button"]` to `[data-variant]`. Badge and ChoiceGroup also carry a `data-variant`, so a
  rule for buttons alone reads `button[data-variant]`.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-111 · The checker reads Base UI.** `APPROVED` (W2-07). `press-missing` (ban 16) also reads Base UI's
  `CheckboxItem`, `RadioItem`, `SubmenuTrigger` and `Option`, and its Trigger, Item, Close and Thumb as
  Radix's; Menu's and PreviewCard's triggers join the overlay triggers it leaves out; a part that renders
  a component (`render={<Button />}`) takes that component's press. `docs/checker-rules.md` and
  `tests/checker.test.mjs` hold it.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-112 · SelectContent and Tooltip on the shared overlay surface.** `APPROVED` (W2-05; plan 3.1).
  SelectContent moves from `--radius` to `--radius-lg`, as every popup: operations 6 to 10px,
  presentation 10 to 16px; Select and Tooltip take
  `--overlay-border`, `--z-popover` and `--z-tooltip`.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-113 · The nav sheets' `aria-describedby`.** `APPROVED` (W2-21). A `SheetContent` with no
  `SheetDescription` passes `aria-describedby={undefined}`, so nothing points at a missing id and Radix
  does not warn: the three navigation sheets (`examples/operations-queue.tsx`,
  `showcase/src/workbench/specs/app-shell.tsx`, `showcase/src/workbench/specs/sheet.tsx`) and the
  ConfirmDialog with no description. Checked in `tests/e2e/overlays-slice3.spec.ts`.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-114 · Static twins `ud-dialog`, `ud-sheet`, `ud-toast`, `ud-kbd`, `ud-copy`, `ud-checkbox`,
  `ud-choice-group`, `ud-product-tile`.** `APPROVED`, slices 2 and 4. Slice 2 built `ud-kbd` and
  `ud-kbd-group` beside the React Kbd (W2-10). Slice 4 built the rest in `css/components.css` (D-83,
  D-84): MIRROR maps `dialog`, `sheet` and `confirm-dialog` to the `ud-dialog` parts, `toaster` to the
  `ud-toast` parts, `choice-group`, `checkbox` and the new `copy-button` to theirs; `drawer` has none (a
  static page uses the bottom `ud-sheet`). `ud-product-tile` is a static pattern (Δ-134). The pressed
  classes `ud-dialog-close`, `ud-choice` and `ud-checkbox` join the checker's `PRESSED_CLASSES`. The
  workbench ChoiceGroup and Checkbox matrices gain their static rows, which moves their two baselines
  (`choice-group-matrix`, `checkbox-matrix`, the rows added and nothing else).
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-115 · Alert actions, dismiss, flush and tone icons.** `APPROVED` (W2-33; planner's reading that the
  icons become D-72's). Amends Δ-82, whose "Alert keeps its own icons" ends: `tones.tsx`'s icons are
  gone. Closes Δ-85's "wait for wave 2". Alert gains:
  - `icon`: the tone's fixed icon first, Badge B's `toneIcons`, the one a toast shows, so a tone has one
    icon everywhere. Opt-in, so an alert written without one is unchanged.
  - `AlertActions`: one or two compact secondary or ghost Buttons under the text, never the accent
    (rule 5: an alert repeats), wrapping on a narrow screen. On a tone's tint the alert sets its own
    ladder (secondary rests on `--card`, ghost hovers to `--card`, both press to `--secondary-pressed`),
    because the neutral hover step is 1.00:1 on the light danger tint (slice's reading).
  - `onDismiss`: a ghost icon Button in the top-right corner, `data-slot="alert-dismiss"`, named
    "Fermer" or "Close" after the nearest `lang` (`dismissLabel` and `lang` win). The text keeps clear
    of it by one control and 8px. When the dismiss had the focus and the caller removes or hides the
    alert, the focus moves to the next control, or the one before (slice's reading).
  - `flush`: full width and square, the lines above and below only.

  The static twin in the same change: `ud-alert-icon` (a mask of the same icon per tone),
  `ud-alert-actions`, `ud-alert-dismiss` (pressed, so it joins the checker's `PRESSED_CLASSES`) and
  `ud-alert-flush`; `js/static/alert.ts` in `dist/ud-static.js` names a dismiss with no name, sends a
  cancelable `ud-dismiss` event, hides the alert and moves the focus the same way. ConfirmDialog's
  refusal Alert uses `icon` instead of its own OctagonAlert. Checked: `tests/contrast.test.mjs` (every
  tone's action and dismiss on its tint, both profiles and themes), `tests/component-css.test.mjs`
  (MIRROR and the twins), `tests/components/slice5.test.tsx`, `tests/e2e/wave2-finish.spec.ts` (the
  dismiss 44px at 375 on touch, in the corner; the actions alike on every tone). The workbench alert page
  gains the layouts icon, actions, dismiss and flush (the flush specimen is 16rem, so it stays whole in
  a quadrant), which grows the `alert-matrix` baseline.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-116 · `showcase/static-product.html`.** `PROPOSED` (W2-34). **Cut**, the brief's first cut line:
  slice 5 ran past its time before it. The static catalog (`examples/static-catalog.html`, Δ-139)
  already shows every batch 2 part on one page and is checked in three engines; a copy of a generated
  product page that loads only `dist/` files moves to wave 3 or to the UDesign Pages migration.
- **Δ-117 · The imitation pages from the registry and the Print link.** `APPROVED` (W2-35). Closes Δ-91.
  Login, Dashboard, Analytics and the System page (KitchenSink) are built from registry parts: Card,
  Field, Input, Checkbox, Alert, Button, IconButton, Badge, MetricCard, Table, ResponsiveCollection,
  EmptyState and Lockup. `showcase/src/components/{Badge,Button,Card}.tsx` are deleted with their
  `showcase-card`, `showcase-badge` and `showcase-button` CSS and every page rule only they used;
  `showcase/src/App.tsx` and the workbench rail mark no page as an imitation. Slice's readings: the
  Dashboard's late orders are a MetricCard whose rise is the negative tone; its table region is named
  "Work order table", so it does not repeat the section's "Active work orders" landmark; the System
  page's action row keeps one primary at most (rule 5) with secondary, outline and ghost Buttons and an
  IconButton. Print's "Open the PDF" is a `.text-link`: `--primary-text` at 500, underlined 1px at a
  4px offset, 2px on hover (fine pointers), `--interactive-pressed` behind it on press, the focus ring
  on keys. This moves six print baselines (below in the approval page).
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-118 · Forced colours.** `APPROVED` (W2-36). In Windows contrast themes the page's colours are
  replaced and shadows dropped, so a state drawn by weight or tint alone disappears. The selected
  TabsTrigger, a pressed toggle Button (`aria-pressed`), the current NavItem (`aria-current="page"`)
  and their twins (`.ud-btn[aria-pressed="true"]`, `.ud-nav-item[aria-current="page"]`,
  `.ud-pagination > a[aria-current="page"]`) are filled with `Highlight` and `HighlightText`
  (`forced-color-adjust: none` on that state only). The fill is `!important` (slice's reading): once
  the system palette is off for that state, a hover or a press would otherwise show its own colours
  under `HighlightText`, as the first screenshot of a pressed selected tab did (white on beige). A
  disabled selected tab or toggle keeps the system's `GrayText`; the tab is underlined so its
  selection still shows. Every Button draws a `ButtonText` edge, and a disabled one `GrayText`. Overlays need no change: shadows go, and their border, transparent in
  operations (`--overlay-border`), is drawn in the system's colour, so a Dialog or sheet keeps its edge.
  Checked with `page.emulateMedia({ forcedColors: "active" })` in `tests/e2e/wave2-finish.spec.ts`
  (Tabs, Button and `ud-btn`, NavItem and `ud-nav-item`, `ud-pagination`, the React Dialog in both
  profiles, the static `ud-dialog`). Not covered: a real Windows contrast theme, and Firefox's and
  WebKit's forced modes.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-119 · Test hardening.** `APPROVED` (W2-37). `tests/e2e/workbench-coverage.spec.ts`: axe reads
  inside every FramedExample frame (14 pages, operations light and presentation dark, with the
  embed-page rules `landmark-one-main`, `page-has-heading-one` and `region` off), and a nameless
  button seeded into a frame is caught; MetricCard joins `PAGES`. `tests/e2e/pages.spec.ts`: a 1024px
  pass on touch where every control is 44px (the task tool's sidebar rows, 36px by D-65, are listed as
  known), and axe on the four ops pages at `data-density="compact"`, light and dark; its target check
  skips Base UI's hidden form inputs (`aria-hidden`, `tabindex="-1"`). `tests/contrast.test.mjs`: a
  metric's change at 4.5:1 on `--card` and `--panel-card`. What the frame pass found and fixed: the
  short-form Popover had no name (now "Edit the note"), and the open menus were squeezed to 137px, so
  they took the phone form and scrolled sideways (Δ-140).
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

- **Δ-120 · Pickers in the ops lists.** `APPROVED` (W2-17, W2-18; slice's reading of the planner's
  "Status and Owner cells").
  - Job queue: the Status and Method filters are multiple-choice chip Pickers with their count (a field
    Picker in the Filters sheet below 1024px); nothing chosen shows every job. The peek's status and
    owner are ghost Pickers that apply at once and write the activity line; the status stays the one
    box (D-75). The shortcut hint uses Kbd. Queue rows hold no Picker (`JobRow` is a button; wave 3).
  - Production table: it has no Owner column, so the job's station (what "Assign" sets) is the owner
    here: a new Station column after Due, a chip Picker in each row ("None" when unassigned). The
    Status cell (shown when the rows are not grouped by status) is a chip Picker that shows the tone
    tag. In a cell the chip has no edge of its own (`border-transparent`), so the table keeps its light
    lines and the tag stays the one box; its chevron shows on the row's hover, on focus, while open and on
    a touch screen, so thirty rows do not repeat it.
  - The bulk bar's Move and Assign are Pickers that apply at once to the ticked rows and clear them, and
    show what the ticked rows share as chosen and what only some have as mixed; the side sheet with its
    Move and Assign buttons is gone. A row ContextMenu on the table names the count on a ticked row and
    acts on every ticked row, as the bar does; on an unticked row it acts on that row and offers Copy
    link. The Annuler toast for these changes came with slice 3 (D-77, Δ-127).

  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-121 · A popup stops its own presses.** `APPROVED` (W2-11 to W2-14; Q2). React passes an event from a
  portalled popup up through the component tree, so a press on a menu item inside a row reached the
  row's own `onClick` and opened it. `isolateEvent` (in `use-overlay`) stops click, pointerdown and
  keydown at the popup and its backdrop; a Picker's trigger stops its click and pointerdown, and only
  its opening keys, so Tab still leaves it.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-122 · A long press, and lifting the finger.** `APPROVED` (W2-12, W2-15). After a 500ms hold the
  ContextMenu's trigger cancels the touch's compatibility mouse events, so the click a browser sends
  when the finger lifts cannot run the item or press the backdrop of the sheet that opened under it.
  Closing puts the focus back on the control the menu was opened from (the row, or the table row's
  checkbox), not on the first control in the area.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-123 · The Picker on touch.** `APPROVED` (W2-14, W2-15). On a touch open the popup takes the focus,
  not the search, so the phone keyboard does not rise over the sheet; a tap on the search types. Closing
  puts the focus on the trigger in every engine (WebKit does not focus a pressed button). Its live
  region is mounted only while a change saves, so a table of Pickers holds no idle live regions.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-124 · The nesting checks for menus and pickers.** `APPROVED` (W2-09 for slice 2's widgets). Check 2
  waits for a widget that closes on its item to unmount before it opens it again; after a long press it
  waits 550ms, Base UI's own guard against the lifting finger; WebKit's "ResizeObserver loop completed
  with undelivered notifications" while a long menu scrolls under the wheel is the one console message
  allowed (a notice, not an error, in the specification); on touch the submenu is opened and run by
  taps, and Escape, Right and Left are checked with the keyboard at 1280. Two `test.fixme`, each naming
  its reason: the WebKit 375 tap on a Combobox or Picker option (spike 13) and the Firefox touch tap on
  the Picker's backdrop (D-80).
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

- **Δ-125 · Dialog sizes, and the default narrows to 480.** `APPROVED` (W2-21; roadmap spec 11).
  `DialogContent` takes `size`: `sm` 320, `md` 480, `lg` 640, and the mobile inline size on a phone,
  whichever is narrower. The default `md` is 480, down from Tailwind's `max-w-lg` (512): slice's reading
  of the spec's "md 480 (default)". No baseline opens a dialog.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-126 · The Toaster waits on focus, and a toast's buttons wrap.** `APPROVED` (W2-19). sonner pauses
  its timers on hover only; the Toaster tells it when the focus enters and leaves the toasts, so a
  keyboard user has the same time (WCAG 2.2.1), and the undo timers read the same state; a hidden tab
  waits too. A toast's action and close wrap under the title when the title needs the room, as they
  do in presentation's larger type, rather than squeezing it to one word a line.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-127 · The table's bulk bar no longer repeats a change.** `APPROVED` (W2-24). The toast says what
  changed ("Moved 3 jobs to On hold") and offers Undo, so the bar's own line about it is gone. Archive
  and Delete for the ticked rows sit behind one "More actions" button, so the bar holds at 375.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-128 · The floor's step notice is the toast.** `APPROVED` (W2-24). Step done applies at once and the
  undo toast says it ("Press done on UD-2041", "Now: Check."); Job done says "UD-2041 done and packed"
  with the next job, in place of the success Alert it showed before, which is gone. A problem report
  keeps its warning Alert, which stays until dismissed.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-129 · Popups inside a Drawer portal to `<body>`.** `APPROVED` (W2-22; spike section 4). A Base UI
  popup opened inside the Drawer is not portalled into it: it goes to `<body>` as the drawer's child in
  Base UI's own tree, which keeps it inside the drawer's focus trap and outside press and returns the
  focus to its trigger. Portalled into the drawer, the drawer's focus manager took the focus back when
  the popup's focused item left the page. The drawer has no transform, so nothing clips either way; its
  toast slot still takes the toasts. Radix's Select and Tooltip inside it pass the same checks.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-130 · ConfirmDialog's `finalFocus`.** `APPROVED` (W2-20, W2-24). A confirm opened from a menu item
  has no trigger to return to once it closes (the item is gone), so `finalFocus` names the control, read
  at that moment: the queue's neighbouring row, the table row's checkbox or the bulk bar's button, the
  record's "•••" button.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-131 · The task tool in French, and toasts above a bottom bar.** `APPROVED` (W2-24). The showcase's
  task page takes `?lang=fr`, so the toast's "Annuler" can be checked; its words were already in both
  languages (D-65). A screen with a bottom tab bar sets `--toaster-inset-bottom` on `<html>` to the
  bar's height, and the Toaster sits above it (the task tool's phone bar does).
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-132 · Tests for slice 3.** `APPROVED`. `vitest.config.ts` also runs `tests/components/*.test.ts`
  (it took `.tsx` only, so `undo-core.test.ts` would not have run), and gives a test 20s, not 5s: a
  whole screen under axe, first in its file on a cold run right after a build, passed 5s on the build
  machine with 16 files in parallel. The nesting checks wait for a host's entrance (W2-21) before
  pressing inside it, measure the dialog's box at rest, and open a context menu in Firefox and WebKit
  by Shift+F10 when the right click's late release closed it (both fire contextmenu on the press;
  under load Base UI read the late release as a press held over the menu); the step is annotated.
  Check 3 gives the host 5s, not 1.5s, to unmount after the second Escape, since the host now leaves
  on fast before it unmounts (W2-21).
  `tests/e2e/workbench.spec.ts`'s walk through every component page gets 600s, not 300s: wave 2 added
  nine pages, and the 1280 walk with four quadrants passed 300s on a loaded run. Two fixtures,
  `fixtures.html?fixture=toasts` and `?fixture=dialogs`, carry the browser checks of
  `tests/e2e/overlays-slice3.spec.ts`; `tests/e2e/ops-actions.spec.ts` runs each ops flow end to end.
  Press exemptions with reasons in `tests/motion-adoption.test.mjs`: `drawer.tsx#2` (DrawerClose renders
  an outline Button), `toaster.tsx#1` (its action and close are ghost Buttons), `tooltip.tsx#1` (the
  trigger passes through with `asChild`); the `--motion-duration-standard` and `--motion-delay-tooltip`
  exemptions are deleted, since the overlays now read both.
  Slice 4: the overlay-nesting fixture mounts a `Toaster` for its toast widget alone. The check "an undo
  toast fired inside the drawer" had no Toaster to render into once the fixture's was removed, and
  failed in all three engines in slice 4's full run.
  Final check (the verify agent, test-only): check 1 polls the focus after each Tab instead of reading it
  once. At a Drawer's last control, Tab lands on Base UI's focus guard, which moves the focus to the
  first control on the next animation frame; the check read it in the same frame and pressed again, so
  the focus left the page. Repeated alone it failed 7 of 20 in WebKit and 4 of 10 in Chromium; with
  two frames between the presses it wrapped 20 of 20, so a person never meets it. The static toast
  check waits for the undone toast to leave before it adds again: the leaving toast stays in the page
  for `--motion-duration-fast`, and under load two toasts had the same title.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

- **Δ-133 · A dialog's footer wraps, and its content stays inside.** `APPROVED` (W2-20, W2-21; found on
  the built page). In presentation's larger type the 320 ConfirmDialog's "Supprimer 3 commandes" and
  "Annuler" did not fit on one line: the footer pushed the dialog's grid column wider than the dialog,
  and the description and the confirm were cut off at its edge. `DialogFooter` now wraps from `sm`
  (`flex-wrap-reverse`, so the last button goes above the others, as the phone's column puts it on
  top), and `DialogContent`'s column is `minmax(0, 1fr)`, so nothing inside passes its edge. Checked in
  `tests/e2e/overlays-slice3.spec.ts`. No baseline opens a dialog.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

- **Δ-134 · `ud-product-tile`, a static pattern with no React component.** `APPROVED` (W2-28; roadmap
  spec 23, "its React form is Pressable plus Card"). One product in a grid: `ud-pressable ud-card
  ud-product-tile` on a link (opens the product) or a button with `aria-pressed` (picks one on the page),
  `aria-current` for the product the page shows; its photo at `--tile-ratio` (square by default),
  `contain` unless `data-fit="cover"` (D-54, D-63); its title and one meta line, with a space between
  them so the name reads "Heavy Tee 8 couleurs". Selected is the selected border and ring, never a
  colour alone. No script: `udStatic.markup.productTile` and the Python `product_tile` write it. The
  workbench page `?component=product-tile` is under `STATIC_ONLY` and `STATIC_PATTERNS`; its React row
  says how to compose it.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-135 · How the static script mounts.** `APPROVED` (slice's reading). Each part claims its element
  with `data-ud-static-<part>`, so `udStatic.mount()` again, or markup added later, never doubles a
  listener. The openers are one listener on the document. A dialog's toast slot is made when it mounts,
  as the last child. The page's `<html lang>` picks the words at the moment of use.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-136 · Copy, one core for both twins.** `APPROVED` (W2-29; slice's reading of the brief). The new
  registry item `copy-button` (in `core`, installs `copy-core.ts` and `@udesign/button`) and the static
  `ud-copy` share `copy-core.ts`: the words (fr "Copier", "Copié", "Copie impossible"; en "Copy",
  "Copied", "Couldn't copy"), the clipboard write, reading a field's value or an element's text, and
  selecting it for a copy by hand. `outline` by default, never the accent. Copied shows the check and
  "Copié" until the button loses the focus, or the pointer leaves it while it has none: Safari does not
  focus a button on a click, so no blur would come. A polite region says it once (in React a status
  span beside the button; on a static page one shared `ud-copy-status`). On a refusal it says "Copie
  impossible" and selects `selectTarget` (static: the element named by `data-ud-copy-from`). The static
  copy swaps its label's words, so it always shows words; an icon-only copy is React only. Workbench
  page `?component=copy-button`.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-137 · The Python helpers write the script's bytes.** `APPROVED` (W2-31). `py/udstatic/` (standard
  library only, every text through `html.escape`): `choice_group`, `swatch_picker`, `product_tile`,
  `dialog`, `sheet`, `confirm`, `toast_region`, `copy_button` (its `from_id` is the script's `fromId`),
  `checkbox` and `kbd`. `py/tests/cases.json` holds 29 shared cases; `python -m unittest discover -s
  py/tests` runs 15 tests, and `tests/static-build.test.mjs` renders every case through both and
  compares the bytes, skipping that one check with its reason where Python is missing. A small `num()`
  writes numbers as JavaScript does (no `.0`). `scripts/build.mjs` copies the package to
  `dist/py/udstatic/` without `__pycache__`; `.gitignore` gains `__pycache__/` and `*.pyc`. The
  udesignpages repository is not touched.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-138 · The workbench reads the static script.** `APPROVED` (slice's reading). The page-canvas
  StaticFrame loads the scripts `examples/static-catalog.html` names (`STATIC_CATALOG_SCRIPTS`, parsed
  from its `<script src="../dist/...">`), so the framed catalog's dialogs, toasts and choice groups work
  there as on a product's page. The coverage test's class check accepts a class anywhere in a
  `className` list. `CopyButton` joins the e2e coverage list and `Product tile` the static pages.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.
- **Δ-139 · The static catalog shows batch 2.** `APPROVED` (W2-32; slice's reading). The articles'
  search gains a "Filtrer" button and a right `ud-sheet` with three `ud-checkbox` lines; a new
  "Personnaliser le t-shirt coton épais" section holds three product tiles, a swatch picker (one colour
  that cannot be had, with its note), sizes, a "Guide des tailles" `ud-dialog`, rows for the delay and
  "Ajouter à la soumission", which applies at once with the 8s "Annuler" toast; "Vider la soumission"
  opens the destructive confirm; a "Partager le catalogue" band has `ud-copy`. The bands alternate
  again. Its one inline script is the page's own change behind the undo toast. It still has exactly one
  primary button and passes the checker. `tests/e2e/static-catalog.spec.ts` keeps axe and the 375 fit
  in every profile and theme, and runs `tests/e2e/static-batch2.ts` (keys, dialogs, sheet, confirm,
  toast and undo, the dialog's slot, 375 fit with a dialog open; in Chromium also the copy, the
  checkbox's drawing and axe with each overlay open), which `static-batch2-firefox.spec.ts` and
  `static-batch2-webkit.spec.ts` run in those engines.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

**Left for the next slice:** IconButton's default tooltip (D-82), the brief's first cut line (slice 3).
Slice 4 left nothing: every Python helper was built.

**Slice 5 (W2-33 to W2-38), 2026-12-13.** Built IconButton's tooltip (D-82), Δ-115, Δ-117 to Δ-119 and
the entries below. Cut: `showcase/static-product.html` (Δ-116), the brief's first cut line.

- **Δ-140 · An open overlay's frame takes the matrix row.** `APPROVED` (slice's reading; found by Δ-119).
  On the Popover, Menu, ContextMenu, Combobox and Picker pages an open overlay is drawn in a frame in
  the Rest column, with every other state n/a, so at 1280 the frame was 137px wide and showed the phone
  form. A row whose rest cell draws and whose other states are n/a for one reason now takes the whole
  row (`spanRestRows`, set by `examplePage` for pages with state columns): the frame gets the row's
  width, at least 768px (scaled to fit when the row is narrower), and the reason is said once under
  it. 43 rows take the row on those five pages (the Picker's "A refused change" too, which is not a
  frame); rows whose states draw are unchanged, and no other page has such a row, so no matrix
  baseline moves. A frame with a fixed width (the 375px phone rows) keeps it. The menu frames inside a
  dialog and a sheet grow to 44rem and 40rem, so the open menu fits below its trigger.
  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

**Review fixes, 2026-12-13.** The skeptic's review of the built wave confirmed 19 findings to fix now;
the fix agent built them in one change, with a test each. Four questions and four later items went to
the lead, not built here.

- **Δ-141 · Wave 2's review fixes.** `APPROVED` (lead's reading of the skeptic's confirmed list; no new
  rule). Each fix keeps an existing record's intent:
  - A long press on a row (W2-18, W2-24): Base UI opens a context menu on its own 500ms timer and sends
    no `contextmenu`, and iOS sends none, so the queue's menu opened with no items and the table's acted
    on the last right-clicked row. The job queue and the production table read the row on `touchstart`
    on the same `ContextMenuTrigger` (a touch outside a row clears it and skips Base UI's handler), and
    `context-menu.tsx` says a page that reads the row must.
  - Tooltip (D-82): a `Tooltip` passes no delay of its own to Radix unless given one, so a
    `TooltipProvider`'s `delayDuration` reaches it; with no provider above, its own provider brings
    `--motion-delay-tooltip`.
  - Picker (D-79): picking what is already chosen returns before `onValueChange`; Base UI still closes a
    one-choice popup.
  - Forced colours (Δ-118): the Combobox's and the Picker's highlighted option draws a solid 2px
    `Highlight` outline, inset 2px. The focus stays in the search, so `:focus-visible` never applied.
  - The overlay edge in operations dark (Δ-108, amended above).
  - The task tool's popups (D-65 departure 1, which D-77 did not amend): a Base UI positioner in
    `data-scenario="task"` sets `--radius-lg: var(--task-radius)` (`css/registry.css`), and a tick's
    hold toast takes `--task-radius` on its box (the box sits outside the region, so it reads the 6px
    fallback; the static `ud-toast` carries the attribute and reads the token).
  - Toasts copy their region (Δ-109): `toast()`, `toast.undo()` and the static twins read
    `data-density`, `data-density-default` and `data-scenario` from `from` (`readRegionAttributes`, out
    of `useRegionAttributes`), a hold staying the task scenario's. The shop floor passes its pane, so
    its step toast's Undo and Close take the floor's 48px; the "Annulé" toast after an undo keeps the
    undo toast's region and language.
  - IconButton (D-82): the button does not point at its tooltip with `aria-describedby`, since the
    tooltip repeats its name; a caller's own still wins.
  - The undo-done toast (D-77): "Annulé" and its tone word follow the undo toast's language, React and
    static; the tone word ends in a no-break space and a colon in French, a colon alone in English.
  - A right click on an open Menu, submenu or ContextMenu is prevented and stays in the popup, after
    the caller's handler (D-78): the open menu covers the next rows, so a second right click often
    landed on it and drew the browser's menu over ours.
  - The consumer notes the slices dropped from the plan (`CHANGELOG.md` For GlobalVision, For Boutique,
    For UDesign Pages): GlobalVision's own `confirm-dialog.tsx`, its sonner Toaster, the WebKit tap,
    the three anchored inputs, the tokens for the dialog keyframes, the hidden anchor span; Boutique's
    old dialog motion; the colour choice's script. The corner numbers are given for both profiles, and
    the AGENTS.md line on `render` names only the items whose trigger takes a Button.

  Approved by Kaleb 2026-12-13: "Approuve all" (scope: "Waves 0, 1 and 2"), as built.

The next derived ID is Δ-142. Round 27's remaining answers then took Δ-142 to Δ-146 (2026-12-13), so the next
derived ID is Δ-147.

## Round 29 - 2026-12-13 (wave 3, lists and tables)

**Numbers:** round 28 ends at D-85, so the plan's D-86 to D-95 keep their numbers. Derived entries start
at Δ-147, not the plan's Δ-140: round 27's remaining answers took Δ-142 to Δ-146 (2026-12-13). The plan's
derived list (`wave-3-plan.md` 6.1) maps in order: its first entry is Δ-147, its last Δ-156; this slice's
own defaults follow from Δ-157.

**Evidence:** wave 3 of `docs/research/2026-12-components/roadmap.md` section 5 (ECH-527, v4.2.0), built
on the branch `feat/v4-waves` on top of v4.1.0 (round 28), unreleased. The plan:
`docs/research/2026-12-components/wave-3-plan.md`, five slices (W3-01 to W3-36), run one after another.

**Kaleb's answers:** on rows that hold controls (roadmap Q2) "Title opens, controls work (Recommended)";
on undo (Q3) "Apply now, 8s Annuler toast (Recommended)"; on labels "E. Show less (Recommended)"; on row
lines "Lists none, tables light (Recommended)"; on phone pagination "Previous, Page 5 of 12, Next
(Recommended)". "Lead's reading" marks where the workflow lead read an answer; "planner's reading" the
plan's own; "slice's reading" a default a build slice took. Each is a default stated as such.

**Status:** every entry in this round is `PROPOSED`, pending Kaleb's approval of the built pages in the
browser, both themes and 375px. Nothing here is released. An entry whose slice has not run yet says so.

**Approved, 2026-12-14:** Kaleb reviewed `wave-3-approval.md` and answered on the row check: "the
checkboxes  deefault dont appear. they use horizontal space and really breaks the view on hthe mobile ops
queue for example so we need to fix so long click to select then checkboxes appear i guess and when
checkboxes appear dont full break the viewe like now its all seperate using too much vertical rest is
fine". Every entry in this round is now `APPROVED`, as built, but these, which stay `PROPOSED`: D-86, D-87,
D-88 and Δ-160, which the row check amends (W4-34, Δ-215 in round 30, changed in wave 4); Δ-155, which
moved Steps and Disclosure to wave 4 (built there as Δ-208); and the items left for later, W3-15, W3-36
and W3-38, which were not built. The fixes of wave 2's open issues (Δ-182 to Δ-191, after this round)
were not part of his review and stay `PROPOSED`. Releasing v4.2.0 still waits for his separate go.

### D-86 · ListRow: the title opens, controls work · `PROPOSED` · amends D-65 departures 9 and 10 (`APPROVED`)

**Kaleb, Q2:** "Title opens, controls work (Recommended)": clicking anywhere on the row opens it, but the
checkbox and the pickers sit on top and work in place; J and K move a highlight, separate from the ticked
rows; like Linear.

**Rule (built by slice 1, W3-05):**

- `ListRows`, `ListRow`, `ListRowGroup`, `ListRowMeta` and `ListRowCheck` in `list-row.tsx`, in `core`,
  importing no Base UI (the "•••" and the context menu come in as nodes). A `<ul>` of `<li>`, never a grid
  or a listbox: a listbox may not hold the check and the pickers, and a grid's cell navigation is wave 5's
  edit grid (planner's reading).
- The title is the one press: a `<button>` (`onOpen`, such as a peek) or an `<a href>` whose `::after`
  covers the row. The check, the controls and the actions are `position: relative; z-index: 1` above it,
  and their popups run `isolateEvent` (Δ-121). Not a `Pressable`: its press scale and outside ring are
  wrong for a target stretched over a row (planner's reading).
- One Tab stop, the highlighted row's title (roving tabindex); the check, the controls and the actions are
  `tabindex="-1"`, reached by the keys (D-88), the row's context menu and the peek. `tabStop="check"` makes
  the check the Tab stop: D-65 departure 9 (task rule 9) becomes this setting.
- The title's `aria-describedby` names the meta and the controls; the check is "Sélectionner …" or
  "Select …" after the nearest `lang`.
- No line between rows (D-70); one line from a 40rem list at `--row-height`, stacked under it; a meta item
  with `drop` (1, 2, 3) leaves at 56, 48 and 40rem; `--row-inset` and `--row-radius` (0) give an inset pill.
- Its look is `ud-list-row` in `dist/tokens.css`, rendered by the React component too (D-83's pattern).
- Amends AGENTS.md rule 2 and DESIGN.md's Pressable line: "A row that holds controls is a `ListRow`: its
  title is the one press, stretched over the row; its controls sit on top and work in place." The
  checker's `div-onclick` message names it; `PRESSED_CLASSES` lends a press to `ud-list-row-title` and
  `ud-list-group-toggle`.
- Not built in slice 1: virtual mode (`virtualizeAt`, W3-15, first on slice 2's cut line).

### D-87 · One selection model and the bulk bar · `PROPOSED`

**Kaleb, Q3:** "Apply now, 8s Annuler toast (Recommended)", for bulk actions too; deletes, invoices and
money confirm first.

**Rule (built by slice 1, W3-03 and W3-06):**

- `selection-core.ts` (no React) and `useSelection` (`use-selection`, in `core`). State: `{ mode: "some",
  ids }` or `{ mode: "all", except }`, plus the anchor. A plain or Ctrl tick toggles and sets the anchor;
  Shift ranges from the anchor to the anchor's state, over the order shown; Shift+J or K extends; Ctrl or
  Cmd+A ticks the page; "Select all 312" switches to `mode: "all"` when every loaded row is ticked and the
  total is larger. A filter drops ticked rows that leave; an "all" clears on a filter (lead's reading: it
  belonged to the old query); paging keeps every tick. A bulk action receives `{ mode: "some", ids }` or
  `{ mode: "all", except }`, to which the product adds its query.
- The count is said once per change in a polite region mounted with the list: "3 sélectionnées", "3
  selected"; "Sélection effacée" when the last tick goes.
- `BulkBar` (`bulk-bar`, not in `core`: its "•••" is a Menu and its choices are Pickers, so it adds
  `@base-ui/react`): shown only while rows are ticked. `placement="float"`: bottom centre of the list's
  pane, 16 above its foot and the safe area, as wide as its content up to the pane less 32, 44 high (48 on
  touch), `--popover`, `--shadow-3`, `--radius-lg`, `--z-sticky`, sliding in on `fast` (none under
  reduced motion). `placement="bar"`: inline in a table's view bar.
- Content: the count, "Select all 312" when it applies, up to 3 ghost actions from 768px (1 below),
  "•••" with the rest, destructive ones last after a separator, a ghost close ("Effacer la sélection",
  as Escape). An action with options is a Picker in the bar and a submenu in "•••". Never the accent.
- `role="group"` named "Actions pour 3 sélectionnées" ("Actions for 3 jobs" on the queue, its words); it
  never takes the focus when it shows; when an action ends the selection with the focus in the bar, the
  focus goes back to the list's Tab stop.
- An action applies at once with `toast.undo` and clears the ticks (Δ-120); Undo puts back every row's
  value and the ticks. A delete, an invoice or money goes through ConfirmDialog and never on the undo
  stack (D-77).

### D-88 · The keyboard map and the off switch for single keys · `PROPOSED`

**Rule (built by slice 1, W3-04; planner's reading, WCAG 2.1.4):**

- `useShortcut(key, handler, options)` (`use-shortcut`, in `core`) is the one way a component binds a
  key. A handled key calls `preventDefault`, so a page's own shortcut on the same letter yields (the
  showcase's T, P and C); a handler that returns false leaves it (T outside a group).
- The map of plan 3.3: J or Down, K or Up; Home, End; Enter, O; X, Space (Space only where rows can be
  ticked); Shift+X, Shift+Space, Shift+J or K; Ctrl or Cmd+A; Escape (the popup, then the page's peek,
  then the ticks, one per press); T folds the group; S and A open the status or the owner Picker (the
  queue binds them; P and L are reserved). Arrow keys move only with the focus in the list or nowhere.
- A single key (a letter, with or without Shift) never fires while typing, with Ctrl, Alt or Meta held,
  during IME composition, with the focus in a dialog, a menu or a listbox, or with
  `<html data-single-keys="off">`. Space is not a single key, so it keeps working (planner's reading).
- `use-appearance` gains `singleKeys` ("on" or "off"), stored and written like the theme and the
  density, and by `appearanceScript` before the first paint; `examples/appearance-settings.tsx` gains the
  switch "Raccourcis d'une touche" (where the switch lives is the planner's reading).
- `undo-core.ts` gives `isEditableTarget`, so it joins `core` with `use-shortcut` (Δ-157).
- Not built: redo (Ctrl or Cmd+Shift+Z, Ctrl+Y), amending D-77 (W3-36, cut; next slice).

### D-89 · DataTable on TanStack Table 9 and TanStack Virtual 3 · `APPROVED` Kaleb, 2026-12-14

Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Rule (the pin and the cost by slice 1, W3-01; the rest by slice 2, measured below):**

- `@tanstack/react-table` `~9.3.1` and `@tanstack/react-virtual` `~3.14.34` (it brings
  `@tanstack/virtual-core` 3.20.0), devDependencies beside Base UI (the repository has no `dependencies`
  section; slice's reading). They belong to the items that use them and never to `core`:
  `scripts/test-registry.mjs` asserts `core` is free of `@tanstack/*` beside `@base-ui/react` and sonner.
- **Cost (W3-01), measured 2026-12-13 with D-76's method:** a Vite 8 library build (Rolldown),
  production, ESM, React and React DOM external, gzip level 9, 1 KB = 1,024 bytes. Vite keeps whitespace
  in an ES library build (it would drop the pure annotations), as it did for D-76's table, so the first
  column reads high; the gzip column is the one to compare.

| Set | Built | Gzip |
|---|---|---|
| a. TanStack Table 9: `useTable`, `FlexRender`, sorting, visibility, grouping and expanding, pagination, sizing, their row models, `sortFns`, `aggregationFns` | 76.2 KB | 18.5 KB |
| b. TanStack Virtual 3: `useVirtualizer` | 51.0 KB | 13.0 KB |
| a plus b | 127.4 KB | 31.1 KB |
| ListRow with `useSelection` and `useShortcut` (and the registry Checkbox, Counter, `cn`) | 78.7 KB | 21.7 KB |
| BulkBar (with Menu, Picker, Button, `cn`) | 338.7 KB | 92.9 KB |

- **Slice 2 (W3-09 to W3-14), 2026-12-13:** `DataTable` (`data-table`, not in `core`) draws with the
  registry `Table`. Columns are TanStack column defs built with `dataTableColumns<T>()`, their `meta`
  typed through `tableFeatures({ columnMeta: metaHelper<DataTableColumnMeta>() })`: `label`, `numeric`,
  `sticky: "start"`, `hideable`, `width`, `minWidth`, `aggregate` (`"sum"` or `"count"`),
  `formatAggregate`, `groupLabel`, `groupOrder`, `cellClassName`. One column sorts (`rowSortingFeature`,
  `enableMultiSort: false`, no removal; one `natural` comparator: numbers by value, text with its
  numbers read as numbers); `columnVisibilityFeature` hides columns. Grouping is DataTable's own over the
  sorted rows, not TanStack's grouping feature: one column, its groups in `meta.groupOrder` then in the
  order met, so a sort never moves a group (lead's reading: TanStack 9's grouped row model reorders the
  groups by the sort). The selection is `useSelection`, never TanStack's row selection, so a list and a
  table share one model.
- **Rows open from the title cell** (`rowTitle`): a link with `rowHref` (through `linkAs`) or a button
  with `onOpen`, with its own press and ring, a `--touch-target-min` box (its cell drops its vertical
  padding), so a tablet finger gets 44 (`tests/e2e/pages.spec.ts` at 1024 on touch). A table row has no press (rule 2); the check, the cell
  Pickers and the "•••" work in place. Planner's reading of Kaleb's Q2 ("Title opens, controls work
  (Recommended)") for tables: a list stretches its title over the row; a table cannot, since the sticky
  cells before the title sit on top of a stretched `::after`, and its cells hold figures people select.
- **Virtual rows (W3-10):** past `virtualizeAt` (1,000 leaf rows) on `(min-width: 768px) and (pointer:
  fine)`, `useVirtualizer` on the Table's own scroll region renders the rows in view, overscan 10, and
  the focused row (a `rangeExtractor` adds it), between two spacer rows (`<tr aria-hidden="true">` with
  one `colSpan` cell). The table is `table-layout: fixed` with a `<colgroup>` from the columns' widths.
  Rows are measured (`measureElement`); the estimate is `--row-height` read from the region, so 36 and
  44 both hold. `aria-rowcount` on the table (every row, the header and the group headings included)
  and `aria-rowindex` on each row. The region needs a height (the pane's); it never grows past
  `100svh`. Limits (DESIGN.md "Data tables"): find in page and print see the rendered rows only; cells
  do not wrap; the group heading does not stick in virtual mode; the range and "Select all" act on the
  data; touch from 768px pages 100 rows at a time (Δ-163).
- **W3-14, measured 2026-12-13** on the production table (`&rows=10000`, 1440 x 1000, Chromium), this
  machine with two other slices testing at once. "First row" is the time from navigation start to the
  first table row; the scroll is 2 s of script moving the region 120px a frame (about 7,200px a
  second, a hard fling), with the long tasks counted. Log: the slice's scratch `w3-14-perf.jsonl`.

| Build | First row, 30 rows | First row, 10,000 rows | Rows in the page (load, after scroll) | Scroll: frames in 2 s, long tasks, longest |
|---|---|---|---|---|
| Test build (React development, as `tests/e2e` serve it), before the fixes below | 2,219 ms | 3,972 ms | 34, 46 | 5, 2, 950 ms |
| Test build, after them | 2,104 ms | 2,544 ms (+440) | 34, 46 | 11, 8, 246 ms |
| Production build, three runs | 594 to 901 ms | 675 to 879 ms (-39 to +263) | 34, 45 | 30, 28, 103 ms |

  The hard gate (fewer than 80 rows in the page) holds, and `tests/e2e/data-table.spec.ts` asserts it.
  The loose gate (first render under 1,000 ms) holds in production; the test asserts the 10,000 rows'
  cost over 30 rows under 1,000 ms, since the development build's page load alone is about 2 s. Three
  fixes came from the first measure: one shared `Intl.Collator` for the sort (`localeCompare` with
  options built one per comparison, about a second on 10,000 rows); rows memoized, so a scroll renders
  only the rows it brings in (TanStack 9's `useTable` returns a new instance each render, so the rows
  use the standalone `FlexRender`); and the "•••" builds its items when it opens. What is left of a
  frame is mounting the rows that come into view: on the production table each row has two Pickers
  (Base UI Combobox) and a Menu. Layout and style take 160 ms and 103 ms of the 2 s; script the rest.
- **`ResponsiveCollection mount="one"` (W3-11):** `useSyncExternalStore` on `(min-width: 768px)`; the
  server and the first hydrating render write both layouts, so the markup matches; after it only the one
  that fits is mounted. DataTable passes it with `mobile`, so a long table is not built twice. The
  default stays `"both"`.

### D-90 · Filter bar, chips, and view state in the address · `APPROVED` Kaleb, 2026-12-14

Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Kaleb, labels:** "E. Show less (Recommended)": a field people split by daily becomes a filter or a
group, not a tag. Kaleb said AI-built screens tend to show too much; prefer showing less. On controls:
"32 everywhere on a mouse (Recommended)" (44 on touch and under 768px).

**Rule (built by slice 3, W3-16 to W3-18 and W3-20):**

- No bar while nothing is set: "+ Filter" (ghost, a plus icon, the F key through `useShortcut`) sits in
  the toolbar. Its Menu lists the fields not yet set; choosing one opens that field's value Picker at once
  (the Menu's close does not take the focus back; the Picker opens when the Menu has finished closing).
  A chip being added is shown but never written to the address until it holds a value; one whose Picker
  closes empty goes, and the focus returns to "+ Filter" (slice's reading).
- `FilterChip`: 32 high (44 on touch and under 768px), `--radius` outer corners, four parts a 1px gap
  apart: the field (text), the operator (a Menu of "is" and "is not"), the value (a Picker, chip trigger,
  several choices, no chevron: "In production", past one "2 statuses" from the field's `plural`) and the
  remove (an IconButton, "Remove Status filter"). On `--secondary` with its hover and pressed steps; never
  the accent. A chip emptied while its Picker is open stays until the Picker closes (slice's reading).
- From 768px a set filter shows the view bar, 44 high: the chips, "+ Filter" (the fields left) and
  "Clear" (ghost), which takes every chip and the bar away and gives the focus to "+ Filter"; removing the
  last chip does the same. Every change applies at once. The rows left are said in a polite region once
  per change of the filters, never on the first render (slice's reading).
- Under 768px: Δ-152.
- The address (`view-state.ts`, installed with `filter-bar`, no React): `status=hold,production`,
  `status=!done`, `q`, `sort=due` or `sort=-due`, `group`, `cols`, `view` and the page number under a name
  the page sets. Only the list's own params are read or written; every other param keeps its value and its
  place; a param left empty or at its default is dropped. A filter, the search, the sort and a display
  change replace the history entry; a view switch pushes one. `browserAddress()` reads `location`, writes
  with `history.replaceState` or `pushState`, and listens to `popstate`; a product passes its router's
  adapter (`README.md` has the Next.js App Router one). Packaging: Δ-168.
- Words in French and English after `<html lang>`, each also a prop (`FILTER_BAR_WORDS`).

**Amends Δ-107:** the queue's filters sheet and its toolbar pickers go. From 768px the chips sit in the
view bar; under 768px they are rows in a bottom Drawer (Δ-152).

**Tests:** `tests/components/view-state.test.ts` (each param, own params only, others kept, replace and
push, Back and Forward), `tests/components/filter-bar.test.tsx` (the parts and their names, add, change,
remove, clear, F, the count, the drawer, axe), `tests/e2e/filters-and-views.spec.ts` (the chips, the
operator, the address round trip, reload, Back, the 375 Drawer, the FilterChip matrix baseline).

### D-91 · Saved views and display options, stored by the product · `APPROVED` Kaleb, 2026-12-14

Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Rule (built by slice 4, W3-26 to W3-29; plan 3.7 is the planner's reading, the points marked
"slice's reading" are slice 4's):**

- A view holds filters, search, sort, group, visible columns and the page's switches (`ViewState`).
  Storage is the product's, behind `ViewStore` (`list`, `save`, `remove`, optional `canSaveShared`,
  `getDefault`, `setDefault`). `createLocalViewStore(key, { seed })` keeps them in localStorage, for the
  showcase and a product with no server; a storage that throws (private mode, quota) rejects the save.
- `useViewState` (`use-view-state`, a hook, not in `core`: it reads the Toaster): the working state
  lives in the address. A view whose state is its saved one writes `view=` alone; a changed one writes
  the whole snapshot beside it (`status=hold,production`, `owner=!Théo`, `q`, `sort=-due`, `group`,
  `cols`, `opts`), and an empty snapshot writes `q=`, so a reload never reads the clean view (slice's
  reading). A filter, search or display change replaces the history entry; a view switch pushes one,
  so Back returns to the last view. Only its own params are written; the page's others stay in order.
- `dirty` compares after normalising: values and filters sorted, empty filters, a blank search and
  switches that are off dropped, the page's default sort dropped. Unsaved changes of a view are kept in
  memory for the page's life, so switching away and back finds them (planner's reading).
- Built-in views are only saved as new: "Save view" on one asks for a name. "Set as default" in Display
  saves only the display part (group, sort, columns, switches); on a built-in view it is kept as the
  person's display for that view, a store entry under the built-in id, never its filters (slice's
  reading). A save that fails shows an error toast (`toast.error`, it stays until closed) and the view
  stays dirty.
- `ViewTabs` (`saved-views`, not in `core`: it adds Base UI through its Menu and Popover): the views as
  link tabs in a `nav` named "Views" ("Vues"), each `<a href="?view=id">` with `aria-current="page"` on
  the active one, so a middle click opens a view in a new tab; the underline look of D-92, drawn by the
  component itself while `link-tabs` is slice 3's (slice's reading; after the merge it may use
  LinkTabs). A changed view shows a 6px dot after its name in the quiet ink, and the hidden words
  "unsaved changes" ("modifications non enregistrées"): never a colour alone (ban 11). One ghost "Save
  view" while changed. A ghost "•••" (icon button "View options") acts on the active view: Save for
  everyone (only with `canSaveShared`), Save as new view, Discard changes, Rename, Duplicate, Set as
  default (a check and "Default view" once it is), then Delete, destructive, through ConfirmDialog.
  "+" is an IconButton "New view" opening a Popover with a name field. Views past the width scroll
  sideways and the active one stays in view: the "More (n)" menu is the plan's cut line, not built.
- `DisplayOptions` (`display-options`, not in `core`): a ghost "Display" button (sliders icon,
  `aria-keyshortcuts="Shift+V"`, Shift+V through `useShortcut`) opens a 320 Popover: Group by and Sort
  by as NativeSelect rows (no popup inside the popup), the label above each, with a "Descending"
  toggle; the page's switches; the visible properties as a ToggleGroup, every one on written as no list
  (slice's reading); "Reset" (ghost, back to the view's display) and "Set as default" (secondary), both
  disabled until the display differs from the view's. Layout as a segmented ChoiceGroup only where a
  page offers both. No density: Q7 made density the app-wide Appearance setting (D-70). Under 768px
  `inline` renders the same rows as a section of the Filters drawer (`FilterDrawer`'s slot, D-90) or of a
  Display sheet, with no button and no Shift+V (Δ-173).
- The job queue and the production table use them (Δ-172, Δ-173).

### D-92 · Underline Tabs and link tabs · `APPROVED` Kaleb, 2026-12-14

Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Rule (built by slice 3, W3-21 to W3-23):** Tabs stays on Radix (D-76); the default stays `track` in
v4.2.0, so no consumer's tabs change on re-add (planner's reading).

- `TabsList variant="underline"`: a bar 44 high with a hairline at its foot; each tab 14/20 at 500 with
  12 inline padding, its hover and pressed tones on a box `--control-height` high (32 on a mouse, 44 on
  touch) with `--radius` corners. The current tab is the ink at 600 over a 2px
  `--interactive-selected-border` bar; a hidden bold copy of its label (`data-text`, from string children
  or `text`) holds its width, so nothing shifts. Left and Right move and activate (Radix's automatic mode).
  Disabled tabs take the disabled roles. Past the width the bar scrolls sideways and keeps the current tab
  in view (`keepInView`, sideways only). Never the accent.
- `LinkTabs` and `LinkTab` (`link-tabs.tsx`, in `core`): the same look as a `<nav>` of links, the current
  one `aria-current="page"`, each link a Tab stop; `asChild` takes a router's link; `disabled` sets
  `aria-disabled` and its press does nothing.
- Static `ud-link-tabs` and `ud-link-tabs-item`; the underline tabs render the same classes (Δ-171).
- The record page's Overview, Files and History use `variant="underline"` (W3-23).

**Tests:** `tests/components/search-and-tabs.test.tsx`; the tabs matrix gains an underline block
(`tabs-matrix.png`); `tests/e2e/filters-and-views.spec.ts` measures that selecting a tab moves no width
and that Left and Right move and activate.

### D-93 · Segmented ChoiceGroup and ToggleGroup · `APPROVED` Kaleb, 2026-12-14

Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

Amends D-49, as D-59 did. **Rule (built by slice 4, W3-24, W3-25; plan 3.8 is the planner's reading):**

- `ChoiceGroup variant="segmented"`: two to five views or modes in a toolbar (a list's scope, list or
  table). The same radio group as the other variants: one Tab stop, the arrows move and choose, Home and
  End, the same core (`choice-group-core.ts`) and static script. A track on `--muted` (the field fill,
  `--panel-card-field`, in a card in the panel, wave 1 issue 1), `--radius` corners, a 1px `--border`;
  it takes the width of its segments, not of its parent, and scrolls sideways when the parent is
  narrower (slice's reading). Segments are the control's height (32 on a mouse, 44 on touch and under
  768px, Kaleb: "32 everywhere on a mouse (Recommended)"), so the track is 2px taller, 12 inline, labels
  at 500. Hover and pressed take the secondary ladder (`--secondary-hover`, `--secondary-pressed`). The
  chosen segment is a knob inset 4 from the track's outer edge, `--card` fill (`--panel-card` in the
  panel), `--interactive-selected-border` edge and a 600 label whose width is reserved by a hidden bold
  copy (`data-text`), so choosing never moves the segments. No slide (planner's reading: the static twin
  cannot slide without measuring, and the twins match).
- The React variant renders the static twin's classes, `ud-choice-group[data-variant="segmented"]`, as
  ListRow does, so the two read one rule set (slice's reading). A segment's name is its label: like
  `button`, it carries no `aria-label` unless it is unavailable.
- `ToggleGroup` (`toggle-group`, Base UI ToggleGroup and Toggle, D-76; not in `core`): several choices,
  each on or off on its own (the properties a list shows). A named `role="group"` of `aria-pressed`
  buttons, one Tab stop, the arrows move (Home and End), Space and Enter press. Off: the control's height
  (32 or 44), 12 inline, a 1px `--border-strong` edge, `--radius` corners. On: the selected fill and
  edge (`--interactive-selected`, `--interactive-selected-border`, `--interactive-selected-foreground`)
  plus a check before the label, so it never rests on the fill alone (ban 11); the start padding drops
  to 8 to make room, so an on toggle is wider than an off one (slice's reading, as a filter chip shows
  its check). It renders `ud-toggle-group` and `ud-toggle` itself.
- Static `ud-toggle-group`: each toggle a `<label class="ud-toggle">` around a native checkbox
  (`ud-toggle-input`, visually hidden, kept for the keyboard and a screen reader) and the same check
  (`ud-toggle-check`), so it needs no script (planner's reading). `udesign-check` lends `ud-toggle` its
  press.

### D-94 · The command menu · `APPROVED` Kaleb, 2026-12-14

Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Planner's reading:** on Base UI Autocomplete, departing from roadmap 3.1's cmdk; Ctrl or Cmd+K is
reserved. Built by slice 5 (W3-30 to W3-32); cmdk was not needed: Autocomplete passed every check the
plan named as the fallback's trigger (the active option by `aria-activedescendant` inside the Radix
Dialog, the groups, the focus trap, WebKit), so nothing was installed.

**What it is (slice 5).** `command-menu` (not in `core`; it adds `@base-ui/react` ~1.9.0) installs
`command-core.ts` (`registry:lib`, no React) beside it.
- `CommandMenuProvider`, once at the root, owns Ctrl or Cmd+K (a capture listener on the window, so it
  works from a field; a repeat or an IME composition is ignored). `useCommands(items, deps)` registers a
  screen's items while it is mounted; `useCommandContext({ label, items })` names what is in front of
  the person (the newest wins); `useCommandMenu().open(opener)` opens it from a button. The hooks talk
  to a store through a context that never changes, so registering never renders a screen again; without
  a provider they do nothing.
- Groups in order: Recent (the last 5 ids run, on an empty query only, and only ids still registered;
  `localStorage["ud-command-recent"]` or a `RecentStore`), Actions for the context (a chip in the field,
  Backspace on an empty field drops it), Go to, Create, then the product's groups by `order`; empty
  groups hide; at most 50 rows.
- The filter is `command-core.ts`'s own over `Intl.Collator` (sensitivity `base`), passed to
  Autocomplete as `filteredItems`: a word start ranks above a match inside a word, the label above the
  keywords, every typed word must match (slice's reading of the plan's `useFilter`: the order needs a
  rank `useFilter` does not give). Sources run 150ms after the last key with an `AbortController`,
  with "Recherche…" and "La recherche a échoué. Réessayer" rows.
- Keys as the plan says; an item with `children` opens a sub-list (its chip "Revenir de …"), and
  Recent records the sub-list's parent. The dialog is named "Menu des commandes" ("Command menu"), the
  field "Chercher une commande", and the count is said politely 300ms after the last key.
- Look as the plan says. Rows 40, 44 on touch and under 768px; the field 48 (56 under 768px); under
  768px it fills the screen and shows a ghost × named "Fermer" or "Close" after the nearest `lang`. No
  accent anywhere.

**Cost (W3-31), measured 2026-12-14 with the same method:** the built menu over set B.

| Set | Built | Gzip |
|---|---|---|
| B, as measured today | 470.4 KB | 127.2 KB |
| B plus CommandMenu (`command-menu.tsx`, `command-core.ts`, Kbd, its icons) | 492.8 KB | 133.7 KB (+6.5) |
| CommandMenu alone, with the registry Dialog and Kbd | 226.9 KB | 63.2 KB |
| `command-core.ts` alone | 6.0 KB | 2.5 KB |

Autocomplete itself is +0.5 KB over B (W3-01, below); the rest of the +6.5 is the menu's own code, the
model and its icons.

**Cost (W3-01), measured 2026-12-13 with D-89's method:** Base UI Autocomplete over D-76's set B (the
registry Dialog, Sheet, Select and Tooltip, Base UI Menu and Combobox, the registry Popover).

| Set | Built | Gzip |
|---|---|---|
| B, as measured today | 470.4 KB | 127.2 KB |
| c. B plus Base UI Autocomplete | 472.4 KB | 127.7 KB (+0.5) |
| Base UI Autocomplete alone | 181.4 KB | 52.5 KB |

Autocomplete shares Combobox's code, so over B it adds half a kilobyte gzipped. B reads 127.2 KB today
against D-76's 125.7 KB: the registry Dialog, Sheet, Select, Tooltip and Popover grew in waves 1 and 2.

### D-95 · EmptyState, Progress, Pagination, Search, Steps and Disclosure in React · `APPROVED` Kaleb, 2026-12-14

Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

Kaleb's phone pagination: "Previous, Page 5 of 12, Next (Recommended)" (the static form is Δ-145). Steps
and Disclosure in React were cut at slice 5's cut line and move to wave 4 (Δ-155).

**EmptyState (slice 5, W3-33):** `cause`: `no-results` ("Aucun résultat" / "No results", and with
`onClear` the secondary "Effacer les filtres" / "Clear filters"), `nothing-yet` ("Rien pour l'instant" /
"Nothing yet"; the page's create `action`, the one place it may be the screen's accent) and `error`
("Chargement impossible" / "Could not load", and with `onRetry` the secondary "Réessayer" / "Retry"). An
icon per cause on the neutral tag (SearchX, Inbox, CircleAlert); `icon={null}` shows none. At most one
action: `action` wins over `onClear` and `onRetry`, and only the first of several shows. Words after
`<html lang>` (`lang` overrides), each a prop. It now renders the static twin's classes
(`ud-empty-state`, `-icon`, `-title`, `-description`, `-action`), so React and a static page are one
stylesheet. In operations no dashed outline and no sunken fill, and the title in the body's strong style,
not the display font (Kaleb, cards: "No border ever, tone in content (Recommended)"; lead's reading that
an empty state is a card for this rule); presentation keeps its sunken box. `DataTable` passes its
`empty` cause, words and handlers through instead of building its own. The ops pages' empty states name
their cause.

**Progress (slice 5, W3-34):** `progress.tsx`, in `core`, no Base UI and no Radix: `role="progressbar"`,
`aria-valuemin` 0, `aria-valuemax` (`max`, 100 by default), `aria-valuenow` (the value clamped into 0 to
max), `aria-valuetext` (`valueText`), named by `label` or `aria-labelledby`. Without a value it is
indeterminate: `aria-busy`, no `aria-valuenow`, `data-indeterminate`, and a third of a fill that travels
the track once per two turns of a spinner (`--motion-loop-spin`); under reduced motion it rests full at
half opacity. It renders `ud-progress`, which gains the indeterminate rule. The record page's Files tab
shows an upload in progress, in words too. `tests/contrast.test.mjs` holds the fill on its track, the
record's card, a card in the panel and the page.

**Pagination (slice 2, W3-12):** `pagination` is in `core` and imports nothing but `cn`. It writes the
`ud-pagination` markup (`nav.ud-pagination`, `ud-pagination-prev`, the numbers, `<span
aria-hidden="true">…</span>` for a gap, `ud-pagination-page`, `ud-pagination-next`), so one stylesheet
draws both: from 768px the numbers, under 768px one line, "Précédent", "Page 5 sur 12", "Suivant" ("en"
from the nearest `lang`: "Previous", "Page 5 of 12", "Next"). `paginationRange(page, pageCount,
siblings = 1)`: every page up to 7; else the first, the current one and its neighbours, the last, a gap
where two or more pages are skipped (a gap never hides a single page). Links with `href(page)` (through
`linkAs`), buttons with `onPageChange`; the current page `aria-current="page"` (ink on
`--interactive-selected` with its border, never the accent); an end with nowhere to go `aria-disabled`,
a link with no address or a button that keeps its focus. `tests/contrast.test.mjs` holds the current
page's ink on the selected and pressed fills.

**Search (slice 3, W3-19):** `Search` (`search.tsx`, in `core`) is the React twin of `ud-search`: a
`role="search"` form (named by `landmark`, by default the label) around the registry Input of type
search, the wrapper's magnifier, and `ud-search-clear`, an empty button whose x the stylesheet draws,
shown while the field holds text and not held; it empties the field and keeps the focus in it. Escape in a
field that holds text empties it and stops there; in an empty field it passes on, so the page's Escape
still works. Every keystroke calls `onValueChange`; Enter calls `onSubmit` and never reloads. Words after
`<html lang>`: "Effacer la recherche", "Clear search". The static clear is a `type="reset"` button after
the field (it needs a placeholder, which `:placeholder-shown` reads), or a link to the address without
`q`; with it the browser's own clear is hidden (slice's reading). Search leaves `STATIC_PATTERNS` and
`STATIC_ONLY` for `MIRROR` and the builders' list; its workbench page gains React cells.

### Derived (wave 3)

**Δ-147 · ListRow's ring is drawn inside the row.** `APPROVED` The ring is the title's `::after` outline
at minus its width, so the queue pane that clipped the wave 1 Pressable's outside ring (the wave 1
skeptic's finding) cannot cut it off. It uses `--interactive-focus` (the plan wrote `--ring`; the
stylesheet test holds every outline to `--interactive-focus`, and in operations both are the deep accent;
slice's reading). The highlighted row keeps the ring while the keys move it, also with the focus in the
peek: `ListRows` sets `data-keyboard` until the next press anywhere, so a mouse press leaves the hover
tone alone (slice's reading of plan 3.1's "the hover tone plus a 2px ring").
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-148 · The open row keeps the hover tone; the selected fill means ticked.** `APPROVED` On the queue the
open row was the selected fill with its bar; it is now the hover tone with `aria-current="true"`, and the
fill, the bar and the box mean ticked. A visible change (plan section 9).
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-149 · The bulk bar's placements and the toast inset.** `APPROVED` Float and bar as D-87 says. Below
768px the floating bar is fixed to the screen's foot, 16 in from each side, and sets
`--toaster-inset-bottom` on `<html>` to its height plus 16 while it shows, so the toasts sit above it.
`--z-sticky` gets its reader (it left `WAVE1_PENDING_HOOKS`). The float is `sticky` in the pane, so a
page puts it last in a column as tall as the pane (the queue does).
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-150 · Queue rows on ListRow, with the pickers in the row.** `APPROVED` The show-less row (D-75):
title, due or Overdue, the status as a ghost Picker showing its one box, the owner as a ghost Picker. A
press on the row opens the peek; J and K move the highlight and the peek follows; X ticks; S and A open
the status or owner Picker (the bulk bar's for ticked rows); Move, Assign, then "•••" with Archive and
Delete in the floating bar. The queue's `.oq-row` rules go. Closes wave 2's "queue-row pickers wait for
wave 3's ListRow".
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-151 · The production table on DataTable.** `APPROVED` Slice 2 (W3-13): `OpsTable` draws its rows with
`DataTable`. The hand-made sticky `tableClass`, `SortHead` and `GroupToggle` go. The job code is the
title cell, a link to its record (`?page=ops-record&job=…`), and the sticky leading column; the station
and status Pickers stay in their cells; the "•••" and the right click hold the row's menu as before. The
pane keeps `data-density-default="compact"` (Δ-106) and its own one-height view bar (Δ-101), now driven by
`useSelection`. `table-data.ts` gains `makeJobs(n, seed)` (mulberry32, the clients, garments, methods,
statuses and stations already in the file; no new names), and `&rows=` loads up to 100,000 jobs. Under
768px the jobs are `ListRow`s (the client, the status and the due date; the code is the check's hidden
name), 25 a page, with the one-line Pagination. A visible change: the ops-table baselines move (plan section 9).
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-152 · The Method filter as a chip, filters in a Drawer under 768px.** `APPROVED` Amends Δ-107 and
Δ-120. On the queue, Status and Method are filter chips; the Method chip replaces the Method picker, and
the toolbar pickers, the "Filters" sheet and the hand-made search field go (the search is `Search`). The
production table gets the same Status and Method chips and `Search` (it had a search field and no
filter); its empty state reads "No jobs match" and "Clear filters". Under 768px "Filters (n)" (ghost) in
the toolbar opens a bottom Drawer: one row per filter (its label, the operator as a NativeSelect so no
popup opens inside the sheet, a field Picker, remove), "+ Add filter", a slot for the display options
(slice 4), "Clear" and "Done". Changes apply live, so "Done" only closes; F opens the drawer there
(slice's reading). Both pages keep their filters and search in the address with the page number named
`pg`, because the showcase routes its pages by `page`.
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-153 · Static twins.** `APPROVED` Slice 1: the `ud-list-row` family (`ud-list-rows`, `ud-list-row`,
`ud-list-row-check`, `ud-list-row-title`, `ud-list-row-meta`, `ud-list-row-controls`,
`ud-list-row-actions`, `ud-list-group` on `<details>`, `ud-list-group-toggle` on its `<summary>`), CSS
only: a ticked native `ud-checkbox` fills its row by `:has`; and `PRESSED_CLASSES`. A section in
`examples/static-catalog.html`. `ud-filter-chip`, `ud-link-tabs`, `ud-toggle-group` and the segmented
`ud-choice-group` are slices 3 and 4's. Slice 3: `ud-filter-chip` with `ud-filter-chip-field`,
`ud-filter-chip-op`, `ud-filter-chip-value` and `ud-filter-chip-remove` (its parts are links or buttons
the page wires), `ud-link-tabs` and `ud-link-tabs-item` (links with `aria-current="page"`), and
`ud-search-clear`; each in `PRESSED_CLASSES` where it presses, and in the articles section of
`examples/static-catalog.html` (the chip's value opens the existing filters sheet).
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-154 · Task rows on ListRow.** `APPROVED` · amends D-65 departures 9 and 10 (`APPROVED`). Before,
only the title opened a task (departure 9: a mouse-only title button) and the whole row was the tick's
hit area (departure 10); now the tick's hit area is the row's height around the box (`--task-hit`) and
the rest of the row opens the item. Slice 5 (W3-35): the task page's rows are `ListRow`s with
the TaskCheck as their `check`, in `ListRows tabStop="check" keys="list" grouped`: one ListRows holds
Today's "From earlier" and "Today" lists, so the arrows and J or K run from one into the other as the old
`rowKeys` did; a category list and its Done list each have their own. The TaskCheck is the one Tab stop
(roving: the highlighted row's), Space ticks it, Enter on it opens the item, and the title, out of the
Tab order, is the row's press stretched over it, so a click anywhere but the tick opens the item
(Kaleb, Q2: "Title opens, controls work (Recommended)"). The task tool keeps its own look:
`task-tool.css` sets the ListRow back to the row's grid on `.ud-list-row.tt-row`, the tick always shown.
The leave and arrive motion collapses the row's own grid track (0px to `--task-row-height`) instead of a
wrapper's `grid-template-rows`, because a ListRow is the `<li>` itself (slice's reading). The open
item's row keeps its selected fill and bar, without `aria-current` (unchanged). The scope (Mine, Jules,
Everyone) is a segmented `ChoiceGroup` (D-93); its three entries leave the 375 small-target list in
`tests/e2e/pages.spec.ts`. At 44 on touch it is wider than the old buttons, so when the heading and the
scope do not fit on one line ("Aujourd'hui" and "Tout le monde" under about 340px) the scope wraps under
the heading instead of cutting it off. The project table's own rows (`ProjectsView`) keep `rowKeys`: a table is not
a list (slice's reading). The 8 task baselines move.
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-155 · Steps and Disclosure move to wave 4.** `PROPOSED` Slice 5 cut them at its cut line, with the
redo keys (W3-36) and the static admin page (W3-38). `ud-steps` and `ud-disclosure` stay static-only
patterns in v4.2.0 (`STATIC_PATTERNS`, `STATIC_ONLY`); DESIGN.md "Registry components" says so.

**Δ-156 · Tests and forced colours.** `APPROVED` Slice 1: `tests/contrast.test.mjs` holds the ring (3:1)
and the words (4.5:1) on every fill a row takes and the ticked bar (3:1) on the fill, the page and a card;
in forced colours the group's chevron paints in `CanvasText` and the ticked bar in `Highlight`. The vitest
files `selection-core`, `use-shortcut`, `list-row` and `bulk-bar`, and `tests/e2e/list-row.spec.ts`.
Slice 5: `tests/contrast.test.mjs` holds the progress fill (3:1) on its track and three surfaces, an empty
state's words on the surfaces it sits on, its icon on the neutral tag, and the command menu's chip; in
forced colours the progress track keeps a `CanvasText` edge and its fill paints in `Highlight`, and the
command menu's highlighted row takes a solid `Highlight` outline (both checked in
`tests/e2e/command-menu.spec.ts`). The vitest files `command-core`,
`command-menu` and `wave3-slice5`, `tests/e2e/command-menu.spec.ts`, and the command menu over a
Dialog, a Sheet, a Drawer and a bare page in Chromium, Firefox and WebKit at 1280 and at 375 with touch
(`tests/e2e/overlay-nesting.ts`). Slice 5 also ran `list-row`, `data-table` and `filters-and-views` in Firefox and WebKit
(`--browser`, screenshots ignored), 2026-12-14: Firefox 45 of 46 pass (the 375 queue test sets `isMobile`,
which Firefox does not support, so it cannot run there); WebKit 43 of 46. WebKit's three: the
10,000-row table jumps back to the top when scrolled past about half its height (Chromium reaches row
10001; this may be Playwright's Windows WebKit, not Safari, and is not fixed); its first render is
1,011ms over 30 rows against a 1,000ms gate; and at 375 a status chosen in a row by touch showed no toast.
They are open for the next slice.
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-157 · `undo-core.ts` joins `core`.** `APPROVED` (slice's reading) `use-shortcut`, in `core` because
ListRow is, reads undo-core's `isEditableTarget`, so `core` installs `undo-core.ts` (no React, no sonner).
The Toaster still installs it beside it and stays out of `core`. `scripts/test-registry.mjs` keeps the
Toaster and the Drawer out of `core`.
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-158 · Packaging.** `APPROVED` (slice's reading) `selection-core.ts` ships as a file of `use-selection`
and `list-row`, not as an item of its own (the `copy-core.ts` pattern), so it needs no workbench page. The
TanStack packages are devDependencies (D-89).
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-159 · The bulk bar fits its pane.** `APPROVED` (slice's reading) D-87's "as wide as its content
up to the pane less 32" left a narrow pane with actions past the bar's edge (the workbench's
four-quadrant view, a desk with the peek open on a small screen). The bar measures itself after each
render and moves its ghost actions into "•••" one at a time until it fits, then "Select all" (first in
the menu); a new pane width, count width, "Select all" or set of actions measures again from the full
number. The queue passes `visible={{ desk: 2, phone: 1 }}`, so Archive sits with Delete in "•••"
(Δ-150).
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-160 · The queue row fits a 44rem list; the check shows under 768px.** `PROPOSED` (slice's reading)
Operations leaves the list 44rem beside the peek (`--peek-width`). With the check's room and the two
ghost Pickers' padding, the queue's fixed 8.5rem, 9.5rem and 6.5rem columns cut four titles of the sample
data short of the plan's 240px floor, and in `presentation` the owner's name was cut off without an
ellipsis ("Samue"). The queue's columns are now sized by the profile's small text (`--text-sm`) and the
2rem avatar, the status and owner Pickers keep their hover box by reaching into the gap before the
status and the row's end padding after the owner, and the rows start at `--cell-padding-x`, on the line
above them (`--list-row-padding-x`, a hook `ud-list-row` already had). Page glue in `ops-queue.css`,
nothing in the component. In `ud-list-row`, the check and the "•••" hide on a mouse only from 768px:
under it they always show, as controls take the touch size there (Kaleb: "32 everywhere on a mouse
(Recommended)", 44 on touch and under 768px), so a phone-width window with a mouse shows the checks it
would show on a phone.

**Wave 3 slice 2's own entries (Δ-161 to Δ-167).** Slices 2, 3 and 4 were built at once in separate
worktrees, each starting at Δ-161. The merge kept slice 2's numbers and renumbered the others: slice 3's
entries are Δ-168 to Δ-171, slice 4's is Δ-172, and their references moved with them.

**Δ-161 · A group heading stays at `--row-height`.** `APPROVED` (lead's reading) The brief asked for 44
group rows; Δ-60 makes a group heading a body row at the row's height, so it is 36 in a compact table
and 44 at regular density, on `--muted`, sticky under the header outside virtual mode.
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-162 · The sticky parts take the surface under the table.** `APPROVED` (lead's reading of wave 1 issue 3)
The scroll region sets a private `--table-surface` from where it sits: `--background` on the canvas, the
work panel's `--card` in the operations `AppShellPanes`, `--surface-raised` in a Dialog, a Sheet or a
Drawer, the card's fill in a Card; `--table-fill` on an ancestor wins in every case (the production
table's pane paints the card from 768px and sets it). The sticky header (z-index 3, was 1, so the sticky
group heading at 2 passes under it) and the sticky columns (their rows rest on the surface, the cells
inherit the row's fill, so hover and the ticked fill still show) read it. `ud-table` keeps in step:
`.ud-table-scroll` sets the same `--table-surface`, and `ud-table-sticky-columns`,
`ud-table-sticky-start` (with `--sticky-offset`) and `ud-table-sticky-edge` are new. The header's fill
changes on the canvas, from the card fill to the canvas: a visible change.
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-163 · Touch pages, it does not virtualize.** `APPROVED` (lead's reading) Past `virtualizeAt` on a coarse
pointer from 768px, DataTable pages its rows 100 at a time with `Pagination` and writes `aria-rowcount`
and `aria-rowindex`; under 768px `mobile` gives the phone list, 25 a page. A virtual table under a finger
scrolls fast enough to show blank rows, and a tablet press reads better as pages.
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-164 · The production table keeps its own view bar.** `APPROVED` (lead's reading) Its Move and Assign
chips, the "•••" with Archive and Delete, and Clear stay as they were, driven by `useSelection`, so the
tested names and the bar's one height (Δ-101) hold. `DataTable`'s `bar` takes `BulkBar placement="bar"`
for a new table; the workbench shows it.
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-165 · `aria-rowcount` and `aria-rowindex` only when rows are missing.** `APPROVED` (lead's reading) A
table with every row in the page writes neither; a virtual or paged one writes both, the header row 1.
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-166 · DataTable installs `selection-core.ts`.** `APPROVED` (lead's reading) DataTable ranges and ticks
the page in its shown order with `selection-core`'s pure functions; the registry names every import, so
`data-table` installs `selection-core.ts` as its own file, as `use-selection` does (Δ-158).
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-167 · `ud-pagination` styles buttons.** `APPROVED` (lead's reading) The React twin writes `<button
type="button">` when the page changes in place; every `ud-pagination > a` rule has its `> button` twin
(rest, hover, press, focus, current, disabled, the phone line and forced colours), so a static page and
React look the same.
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Left for the next slice:** W3-15, ListRows' virtual mode (`aria-setsize`, `aria-posinset`), the first
item on the cut line: `list-row` is in `core`, and `core` must stay free of `@tanstack/*`
(`scripts/test-registry.mjs`), so it needs either its own small windowing or a `ListRows` slot that
`data-table` fills; the plan should choose.

**Left for the next slice (slice 5's cut line, 2026-12-14):** W3-36, the redo keys (Ctrl or Cmd+Shift+Z and
Ctrl+Y, amending D-77 in D-88); W3-37, `Steps` and `Disclosure` in React (moved to wave 4, Δ-155); W3-38,
`showcase/static-admin.html` and the Python `list_row()`, `link_tabs()` and `pagination()`. Slice 5
reached its 90 minutes after W3-35 and spent the rest on W3-39, the hardening and the records.

**Wave 3 slice 3's own entries (Δ-168 to Δ-171).**

**Δ-168 · Packaging of the filter bar and its address model.** `APPROVED` (slice's reading)
`view-state.ts` ships as a `registry:lib` file of `filter-bar`, not an item of its own (the
`selection-core.ts` pattern, Δ-158); slice 4's items can install it too. `FilterField` is generic over its
option and icon types, so the file imports no React. The address keeps commas, colons and "!" readable
(`status=hold,production`, `status=!done`); a value holding a comma, a percent sign or a leading "!"
escapes it, and a hand-typed value that is not valid escaping is kept as written. A list owns `page`
unless the page names another param, so an app that routes by `page` passes `params: { page: "pg" }`.
`memoryAddress()` is the adapter for a workbench or a test. The FilterChip workbench page shows a part of
the `filter-bar` item, so `tests/workbench/coverage.test.ts` gains a list of such part pages.
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-169 · The showcase keeps a page's own params in the address.** `APPROVED` (slice's reading) The
showcase rewrote `location.search` to its own params on every change, which dropped a list's filters on
the first render and broke "reload keeps the state". It now keeps every param it does not own, as
written, while the same page or workbench component is shown, drops them when that changes, and passes
them into a framed page. Showcase code only (`showcase/src/App.tsx`).
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-170 · A filter chip's quiet parts and its ring.** `APPROVED` (slice's reading) The operator and the
remove's x rest in the quiet text colour on `--secondary` (4.5:1 or more in all four profiles and themes)
and take the ink on the hover and pressed steps, where the quiet colour falls to 3.97:1 (operations
light); the value's inner text takes the part's colour. The ring is drawn outside the part at
`--focus-ring-offset`, over the 1px gap and the next part's edge and raised above it, never inside on the
part's own fill, because the ring on `--secondary-pressed` is 2.61:1 in operations light; on the page
and on a neighbour at rest it is 3:1 or more. A held chip's parts take the disabled roles. In forced colours each part keeps a `CanvasText` edge
and the remove's x paints in `CanvasText`.
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-171 · Underline tabs wear the link tabs' classes.** `APPROVED` (slice's reading) `TabsList
variant="underline"` renders `ud-link-tabs` and `ud-link-tabs-item`, so the underline look has one
stylesheet for the React tabs, `LinkTabs` and static pages. The current bar is a background on the item,
so in forced colours the current tab or link is filled with `Highlight` (Δ-118) and a disabled current
one is underlined. The tabs workbench matrix gains a `variant` block (track, underline); the existing
track checks name `variant: "track"`. `tests/motion-adoption.test.mjs` exempts TabsTrigger and Search
with their reasons (the track classes sit just above TabsTrigger; the underline item's and the clear
button's press are in `css/components.css`).
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Wave 3 slice 4's own entry (Δ-172).**

**Δ-172 · Saved views on the job queue and the production table.** `APPROVED` (slice 4, W3-29;
slice's reading; built as Δ-161 beside slices 2 and 3 and renumbered at the merge) The queue (`?page=ops-queue`) has three built-in views, All jobs, Mine and Overdue, and a
seeded personal one, Embroidery; its Status and Method filters write the view's state; Display holds
Group by (status, owner), Sort by (due date, job code, client) with Descending, and "Show completed
jobs", which brings the picked-up jobs back into the queue. The production table (`?page=ops-table`)
has two built-in views, All jobs (grouped by status) and Overdue (the word the dates use, D-75), and a seeded DTF view; its view bar
holds the tabs and Display with Group by (status, method), Sort by, and the visible columns, which
DataTable hides through `columnVisibility` (the checkbox and the code always show); its sortable headers
write the view's sort. ViewControls and its NativeSelect went; under 768px Display is a sheet. The page
glue is `queue-views.ts` and `table-views.ts`; `tableColumnVisibility(columns)` turns a view's columns
into TanStack's `columnVisibility`. As built in the slice, the search stayed out of the views and the
showcase kept a list of view params (`PAGE_STATE_PARAMS`); the merge changed both (Δ-173).

**The merge's own entry (Δ-173).**
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-173 · The saved views own the address on the job queue and the production table.** `APPROVED`
(merge's reading) Slices 3 and 4 each wrote the same params (`status`, `method`, `q`, `sort`, `group`,
`cols`, `view`) from two models. Joined, one owner writes them:
- `useViewState` owns the address on both pages. The filter bar's chips show the view's Status and
  Method filters and write them back through `views.update`; a view's other filters (Mine's owner,
  Overdue's due date) are the view's own and stay behind its tab, so "Clear" in the bar and a sidebar
  section clear only the chips. The empty state's "Clear filters" clears the search and every filter, on
  both pages (slice 4's queue rule, slice 3's wording).
- The search joins the view: `Search` writes `q` through `views.update`, so it is kept in the address
  (slice 3) and a search marks the view unsaved, as DESIGN.md "Saved views and display" says a view holds
  the search (this replaces slice 4's default that `q` stays local).
- `saved-views-core.ts` takes the filter model, the address adapters and the param formats from
  `view-state.ts` (one escaping for a chip and a view), keeping the snapshot rule, `opts`, the dirty checks
  and the store; `use-view-state` installs `view-state.ts` beside it. `memoryAddress` gains `back()`, and
  its `entries` is the history list for both.
- The showcase keeps a page's params by Δ-169's rule (every param it does not own); slice 4's
  `PAGE_STATE_PARAMS` list went.
- On the queue under 768px, Display is a section of the filter bar's bottom Drawer (its slot), which
  replaced the Filters sheet; the production table keeps its own Display sheet beside the view tabs, as
  slice 4 asked.
- Order from the top of the list: the view tabs with Display, then the filter chips (only while a filter
  is set), then the count and bulk bar of one height (Δ-101), then the rows.

Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Wave 3 slice 5's own entries (Δ-174 to Δ-178).**

**Δ-174 · The command menu gives the focus back by hand.** `APPROVED` (slice's reading) Opened by a key
or from code, the Radix Dialog has no trigger to return to, so the store records what held the focus as
it opened (or the button passed to `open(opener)`, or the `currentTarget` of the click event when a page
writes `onClick={menu.open}`, because Safari gives a pressed button no focus) and
puts it back on close; after a Go to, the new page's first `h1` (or `main h2`) takes the focus, with
`tabindex="-1"` added. An item's `run` waits until the menu has closed and the focus is back, so its
toast renders in the page, not in the closing dialog's toast slot (D-77). The open menu carries
`data-open`, as a Base UI popup does, so one attribute marks every open popup.
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-175 · The command menu's listbox is its scroll container.** `APPROVED` (slice's reading) Axe flags a
scrolling region no key can reach; the options are reached from the field (`aria-activedescendant`),
which axe accepts only when the region that scrolls is the combobox's own popup. So the list scrolls, not
the body around it.
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-176 · In the showcase, Ctrl+K opens it on the ops screens only.** `APPROVED` (planner's reading,
plan section 4: "every ops page") One provider wraps every showcase page, so it stays mounted through a
Go to and the focus lands on the new page's heading; its shortcut is on for the job queue, the record,
the production table and Shop Floor. Go to lists each showcase page by the workbench rail's name, with
codes and French words as keywords ("tableau", "dossier"); Create holds "New job", an info toast in this
preview. No visible button opens it on these screens.
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-177 · The job queue's commands.** `APPROVED` (slice's reading) "Actions for 3 jobs" while rows are
ticked (Change status…, Assign to…, Archive), else "Actions for J-2418" for the highlighted job that the
filters still show (Open, Change status…, Assign to…, Copy link, Archive). Each is the row menu's or the
bulk bar's own action, so it applies at once with its Undo toast (Kaleb, Q3: "Apply now, 8s Annuler
toast (Recommended)"). Delete is not offered: it confirms first, from the row menu or the bulk bar (D-81).
The current status and the current owner show in their sub-lists, disabled, with the reason.
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-178 · EmptyState and Progress render their static twins' classes.** `APPROVED` (slice's reading)
Both React twins now write the `ud-*` classes, so a static page and React are one stylesheet, as Search
and Pagination are (Δ-153). EmptyState's spacing follows `ud-empty-state`: 8 between its parts, the
action 16 below the text, so its title sits 4 further from its description than the old Tailwind
EmptyState drew it. `progress` joins `core` (48 files) and leaves `STATIC_PATTERNS` and `STATIC_ONLY` for
`MIRROR` and the builders' list.
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-179 · Lists after the wave 3 skeptic: a tick keeps the highlight, the bulk bar keeps its room, a
ticked row keeps its fill.** `APPROVED` (fix's reading, from the skeptic's confirmed list) D-87 said "a
tick never moves the highlight", but a press on the check moved it, and the open peek followed it. Now
only a plain press on the title sets the highlight; a press on the check, a Shift or Ctrl tick and hover
never do. A check focused by the keyboard (Tab onto the task tool's check, `tabStop="check"`) sets it,
read on the check's slot so a custom check (`TaskCheck`) does too. While `BulkBar` floats it sets
`--bulk-bar-room` (its height, 16 above and below it, the safe area) on the list named by `listId`, as
it sets `--toaster-inset-bottom`; `ud-list-rows` gives its rows that as their scroll margin, and J and
K scroll the row, not its title, into view, so no row the keys reach stays under the bar. Under 768px,
where the bar is fixed and out of the flow, the list keeps the room as its padding too; from 768px the
sticky bar is its own room in the flow, so the list adds none (a padding there would leave a blank band
under the last row; fix's reading of the skeptic's "padding-block-end"). A ticked row that is also
highlighted, open or keyboard-focused keeps the selected fill (Δ-148: the fill means ticked); before,
the open and focused rules outweighed it and showed the hover tone.
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-180 · The production table after the wave 3 skeptic.** `APPROVED` (fix's reading) DataTable's phone
list follows the desk's order: grouped, the groups in `meta.groupOrder`, each in the sort (it listed Done
jobs first). `mobilePage` and `onMobilePageChange` control its page; the production table keeps it as
`pg` in the address, with the view it belongs to in the history entry, so a reload, Back and Forward keep
the page and a filter, the search or another view starts again at page 1. On touch a row is 44, not 45:
the check, the title and the "•••", each as tall as the row, overlap its 1px line. The loading rows draw
their bars on `--secondary`, one step off the canvas, the work panel's card and a card (on the
operations light canvas `--muted` is the canvas), and none in the check and "•••" cells; no 3:1 pair is
reachable with these tones, so the test holds only that they differ. Virtual mode's column widths are
trimmed (code 96, client 140, garment 160, method 104, qty 64, unit 96, total 104, due 150, station 136,
status 140), so the grouped table, 1,154 wide, fits the 1440 pane. Under 768px the selection bar shows
one action, Move: Assign moves into "•••", first, as "Assign 3 jobs to" with the stations, so the bar no
longer pans the page at 375. Its close is named "Clear selection", as the queue's is, apart from the
filter bar's "Clear". The phone's Display sheet has no visible properties, which a phone row does not
show. The sort line says "soonest first" or "latest first" for the due date, "A to Z" or "Z to A" for
the code and the client, "lowest first" or "highest first" for figures. On the job queue a row's status
or owner toast names the job's title under its code, as Archive does.
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

**Δ-181 · A held filter chip says so; the command menu's chip remove is 44 on touch.** `APPROVED` (fix's
reading) A disabled `FilterChip` carries `aria-disabled="true"` on its group, and the static chip takes
the same attribute (`ud-filter-chip[aria-disabled="true"]` greys its parts), so the field's text, which
sits outside any disabled control, is not read as live text (axe held it to 4.5:1 and found 3.17:1). The
command menu's context-chip remove stays 28 in the chip and gets a 44 hit area on touch and under 768px,
where a tap is its only use (ban 20, D-33).

The next derived ID is Δ-182.
Approved by Kaleb 2026-12-14 (review of wave-3-approval.md: "rest is fine"), as built.

## Wave 2 open issues (fix/w2-open-issues)

**Numbers:** wave 3's round ends at Δ-181, so these take Δ-182 to Δ-191, in the order of the open issues'
numbers. The notes wrote them as letters (Δ-A to Δ-D, Δ-F4, Δ-S6 to Δ-S12); the mapping is at the top of
`docs/research/2026-12-components/wave-2-open-issues.md`. No D number.

**Evidence:** that notes doc, with each issue's cause, fix, files, tests and runs. The open issues are
`wave-2-approval.md` section 4's; 1 to 8, 10 and 12 were fixed on `fix/w2-open-issues` (one commit,
`e894203`, from wave 2's `4a8cd33`) and merged into v4.2.0 (ECH-527). Issue 9 (the tablet queue rows) is
wave 3's ListRow and issue 11 (archived proposals) stays as it is.

**Status:** every entry is `PROPOSED`. They fix v4.1.0 parts, so their CHANGELOG lines are under
"Unreleased: v4.1.0".

**Δ-182 · A tap selects a Combobox or Picker option in WebKit (wave 2 open issue 1).** `PROPOSED` (no
visible change; amends D-79's Combobox and Picker, closes base-ui-spike.md section 13's tap question as
far as Playwright's WebKit shows). Base UI prevents the `pointerdown` on every option to keep the focus in
the field, and after a prevented `pointerdown` Playwright's WebKit sends no `mousedown`, `mouseup` or
`click` for a tap, so the option was never picked (measured event by event). `tapSelects` (combobox.tsx),
on each option's `onPointerDownCapture`, lets a touch `pointerdown` through: it swallows the one
`preventDefault` call Base UI's handler makes next, which still records the press. Base UI's
`onMouseDown` keeps the focus in the field, and its `mouseup` path does not pick twice. A mouse, a pen and
the keys are unchanged. The suite's three `test.fixme` are real tests now, in Chromium, Firefox and
WebKit. A real iPhone is unconfirmed.

**Δ-183 · A tap on the Picker's backdrop closes it in every engine (wave 2 open issue 2).** `PROPOSED` (no
visible change; D-85's backdrop). Base UI closes a combobox on a touch only at the `click`. The tap's
`mousedown` moved the focus out of the popup, which Base UI counts as a press inside its tree until a
microtask clears it; Playwright's Firefox runs no microtask between the tap's `mousedown` and its `click`
(measured), so it ignored the click. The backdrop prevents its `mousedown`: the focus stays in the popup
until it closes, then returns to the trigger. The Menu closes on the touch itself and needs nothing.

**Δ-184 · The touch, clipboard, checkbox and forced colours checks run in every engine that can (wave 2
open issue 3).** `PROPOSED` (tests only). Firefox now runs forced colours, the copy, the `ud-checkbox`
drawing and, at 375, the popup scroll by the wheel; WebKit runs the copy (the text read off `writeText`,
since it refuses to read the clipboard back; the words come back once the pointer leaves, and once the
focus leaves, each driven on its own, since WebKit does not focus a button on a click) and the checkbox.
Named skips say why the rest cannot: Playwright drives a touch drag or a held touch only through
Chromium's DevTools protocol; WebKit matches `forced-colors` under emulation but never repaints. A real
phone still settles the touch drag and the long press outside Chromium.

**Δ-185 · The browser tests wait for the state they check (wave 2 open issue 4).** `PROPOSED`, test-only
(amends Δ-132). The Toaster's two "every timer waits" tests run on Playwright's clock, paused while the
test clicks and moves the pointer or the focus, so a slow click cannot use up a toast's 1s before the
pause is tried. The Tooltip's two delay tests measure the delay in the page, from the pointer's first move
to the tooltip's mount, instead of a fixed wait after the hover. The overlay-nesting checks scan a popup
with axe once it is at rest (an entrance read at part opacity failed contrast), wait for a closing overlay
to close, finish its exit and unmount, each step on its own, instead of a fixed 1.5s, decide a late
right-click release (Firefox and WebKit) by the reason the fixture records as Base UI closes the menu
(only its `cancel-open` is reopened by the keys; any other reason fails), and tap again, up to three
taps, when Firefox read the driver's tap as a long press (the page was slow to handle its touchstart, so
no click followed; recorded, annotated). A wait for animations to end polls them, never awaits their
`finished` (a page that stops drawing held such a wait to the test's 300s), and the dialog's "while it
leaves" read asks the page, which answers at once when the dialog has already gone, where a locator
waited for it with no timeout. The frames' axe test runs one test per page and view. A navigation refused
a socket by Windows (`net::ERR_NO_BUFFER_SPACE`) goes once more (`tests/e2e/navigate.ts`). Not fixed, from
a page that stops drawing on a loaded machine: the matrices' screenshot waits and press "table,
presentation-dark".

**Δ-186 · Old Safari opens the static dialog without motion, and the toasts fall back to a list (wave 2
open issue 5).** `PROPOSED` (no change; D-83). Before Safari 17.5 there is no `@starting-style`: a
`ud-dialog` or `ud-sheet` opens drawn whole in its first frame, with no entrance, which is never broken,
so no fallback is added. Measured in the three engines with the blocks deleted. Without the Popover API
(before Safari 17, Firefox 125) the toasts stay in the fixed region as a list, on top, three at once,
Annuler working: measured in the three engines with `showPopover` removed, where jsdom measured it
before.

**Δ-187 · `dist/ud-static.min.js`, the static parts minified (wave 2 open issue 6).** `PROPOSED` (amends
D-83). `npm run build` writes `dist/ud-static.js`, readable, whose opening comment documents the parts,
unchanged, and `dist/ud-static.min.js` from the same sources, minified (27 KB, 9.4 KB gzip, against 60 KB
and 16.2 KB), with its source map `dist/ud-static.min.js.map`, whose sources are named from the
repository root and carried in it. Both give the same `window.udStatic` (`tests/static-build.test.mjs`
compares the API, the markup and the behaviour). A page links one, never both.

**Δ-188 · The task tool on a phone: the Today switch wraps under a long title, and the tool is the screen
(wave 2 open issue 7).** `PROPOSED` (amends D-65's showcase; page CSS only). Today's header is a wrapping
row: the title keeps `--text-h1` and grows, the Moi / Jules / Tout le monde switch keeps its width and
wraps under the title where both do not fit (French "Aujourd'hui" at presentation's 40px at every phone
width, at operations' 20px at 320), instead of drawing over it. On a phone, and in a device frame at a
phone's width, the tool fills the screen (`100dvh`, no frame edge), so its bottom bar sits at the screen's
foot and the toasts above it. Measured: no line of text over another in any view, both profiles, French
and English, at 320, 375 and 430, in Chromium, Firefox and WebKit. On the merge: wave 3 had made the same
header a wrapping row (its switch the segmented ChoiceGroup, W3-35); the header keeps this entry's rules
(the title grows, the switch keeps its width, the date line 4px under) with wave 3's 12px between the
title and the switch.

**Δ-189 · The hold toast's corner reads the --task-radius token wherever it is rendered (wave 2 open
issue 8).** `PROPOSED` (amends D-65 departure 1 and Δ-141's toast corner; nothing visible changes while
the token is 6px). sonner's `<li>` draws the toast's box in its own portal, outside the scenario region,
so its `var(--task-radius, 6px)` took the fallback unless a product put `data-scenario="task"` on `body`
or `html`. The registry Toast copies its region onto that `<li>` before the first paint (a hold's `task`,
or the region its `from` element gave it), so the corner reads the token; the fallback stays for older
tokens.

**Δ-190 · `ud-checkbox-tile`, the static large check tile (wave 2 open issue 10).** `PROPOSED` (amends
D-84; the static twin of Shop Floor's large check, whose own CSS is left alone). A
`<label class="ud-checkbox-tile">` around a native `ud-checkbox`, `ud-checkbox-tile-label` and an
optional `ud-checkbox-tile-detail`: one press target at least a touch target plus 12px above and below, a
control's boundary and corner on `--card`, the canvas ladder's hover and the subtle press on the whole
tile, ticked or not (held, a ticked tile takes the pressed fill, as a chosen choice does); ticked takes a
chosen choice's selected boundary, fill and inset ring while the box shows its check, never the accent
fill; the focus ring goes round the tile alone, the box drawing none, in forced colours too. For a list
someone confirms item by item on a touch screen. Shown in the static catalog.

**Δ-191 · The sticky table header reads --z-sticky, inside an isolated region (wave 2 open issue 12).**
`PROPOSED` (amends Δ-108's stacking, plan 3.8's sticky header and, on the merge, Δ-162's z-index 3;
nothing visible changes). `--z-sticky` had no table reader. The sticky header cells of Table
`stickyHeader` and `ud-table-sticky` stack at `--z-sticky`, and the table's scroll region isolates its
stacking, so the header is over the rows and any sticky cell inside the table, and the table stays under
the page's own sticky bars, the toasts and the popups. A sticky column's header cell stacks one above
`--z-sticky`. On the merge into v4.2.0, W3-09's sticky columns take it: the header cells at `--z-sticky`
(were 3), a `sticky="start"` header cell (TableHead, `ud-table-sticky-start` in `thead`) at `--z-sticky`
plus one (was 4); the body's sticky cells stay at 1 and DataTable's sticky group rows at 2 and 3, all
under the header. The region keeps W3-09's `--table-surface` and adds `isolate`. The production table's
own sticky columns went with wave 3 (W3-13), so its `calc(var(--z-sticky,10) + 1)` is now the registry's.

The next derived ID is Δ-192.

## Round 30 - 2026-12-14 (wave 4, records)

**Numbers:** round 29 ends at D-95, so the plan's D-96 to D-108 keep their numbers. The wave 2 open issues took Δ-182 to Δ-191, so every derived entry of `wave-4-plan.md` moves up by 13: plan Δ-179 is Δ-192, Δ-180 Δ-193, Δ-181 Δ-194, Δ-182 Δ-195, Δ-183 Δ-196, Δ-184 Δ-197, Δ-185 Δ-198, Δ-186 Δ-199, Δ-187 Δ-200, Δ-188 Δ-201, Δ-189 Δ-202, Δ-190 Δ-203, Δ-191 Δ-204, Δ-192 Δ-205, Δ-193 Δ-206, Δ-194 Δ-207, Δ-195 Δ-208, Δ-196 Δ-209, Δ-197 Δ-210, Δ-198 Δ-211, Δ-199 Δ-212, Δ-200 Δ-213. Every later slice reads the plan's numbers through this mapping. Slice 1's own entries start at Δ-214. Slices 2, 3 and 4 run at once: an entry one of them adds beyond this list is written `Δ-225`, `Δ-231`, `Δ-235` and so on in its worktree, and the lead numbers them from the next free number on the merge. **On the merge (2026-12-15):** slice 2's `Δ-225` is Δ-215, slice 4's `Δ-235` and `Δ-236` are Δ-216 and Δ-217; slice 3 added none. The item the lead added to slice 2 from Kaleb's review, which slice 2's brief called W4-17 (the plan's W4-17 is slice 3's DatePicker), is W4-34, after the plan's last item, W4-33.

**Evidence:** wave 4 of `docs/research/2026-12-components/roadmap.md` section 5 (ECH-527, v4.3.0), built on the branch `feat/v4-waves` on top of v4.2.0 (round 29) and the wave 2 open-issue fixes, unreleased. The plan: `docs/research/2026-12-components/wave-4-plan.md`, five slices (W4-01 to W4-33): slice 1 first, slices 2, 3 and 4 at once, slice 5 last. The owner answers of 2026-12-13: `docs/research/2026-12-components/owner-answers-2026-12-13.md`.

**Kaleb's answers:** on labels "E. Show less (Recommended)"; on undo "Apply now, 8s Annuler toast (Recommended)"; on cards "No border ever, tone in content (Recommended)"; on row lines "Lists none, tables light (Recommended)"; on controls "32 everywhere on a mouse (Recommended)"; and his answers of 2026-12-13, each quoted in the entry it builds. "Lead's reading" marks where the workflow lead read an answer; "planner's reading" the plan's own; "slice's reading" a default a build slice took. Each is a default stated as such.

**Status:** every entry in this round is `PROPOSED`, pending Kaleb's approval of the built pages in the browser, both themes and 375px. Nothing here is released. An entry whose slice has not run yet says so, and its slice fills it.

**Approved, 2026-12-16:** Kaleb reviewed wave 4 in the approval tool (`approvals/wave-4.json`, his answers in `approvals/wave-4.answers.json`) and wrote "Alright i just completed the approuvall all is good except for one where i left a comment". Every entry in this round is now `APPROVED`. Δ-210 is approved with his one change applied: on `w4-record-top` he wrote "Yes but the arrow icon is not a propre i on it doesnt look good", so the phone trail's text arrow became lucide's ChevronLeft (`ud-breadcrumbs`, React and static). He took the recommended option on every question: six differ from what was built and are built now, 117 (b, the year only past 6 months ahead, D-99), 121 (b, a borderless due date in the peek, D-100, Δ-210), 122 (b, `linkAs` on Breadcrumbs, D-102, Δ-205), 124 (b, "Title" in the record title's hint, D-97), 126 (b, Effacer beside the presets on a phone, D-100, Δ-213) and 131 (b, the DatePicker's example line starts with "Essayez :", "Try:", D-100, Δ-203); 116, 118, 119, 120, 123, 125, 127, 128, 129 and 130 are option a, as built. Question 131 he first marked Later in the tool, then corrected it the same day: "The date picker was a mistake it was approuved ony thhe record header needs the change." (Kaleb, 2026-12-16; the answers file holds it as approved, option b, with that sentence). D-86, D-87, D-88 and Δ-160 (round 29), which stayed `PROPOSED` for the row check that Δ-215 amends, and Δ-155 (built as Δ-208) were not re-marked here: they are wave 3 records. Wave 5 (round 31) is not part of this approval. Releasing v4.3.0 still waits for his separate go.

### D-96 · The peek, a panel beside the list · `APPROVED` Kaleb, 2026-12-16 · amends D-20 (the operations shell gains a peek pane) and D-40 (a panel that is not modal)

Approved by Kaleb 2026-12-16 in the approval tool (`approvals/wave-4.answers.json`; "Alright i just completed the approuvall all is good except for one where i left a comment"), as built. Question 118, option a: held to 360 by the panel.

**Kaleb, labels:** "E. Show less (Recommended)". The peek is the home of what left the row: code, client, methods and quantity.

Slice 1 laid its column: `AppShellPanes` gives a docked `[data-slot=peek]` child an `auto` column after the list's `minmax(0,1fr)` and is the floating peek's containing block (Δ-214).

**Rule (built by slice 2, W4-09 to W4-11 and W4-15; DESIGN.md "Lists and rows"):**

- `peek.tsx` (`Peek`, `PeekTitle`, `PeekBody`, `PeekSection`, `usePeek`) and `peek-core.ts` (no React). The item `peek` is not in `core`: its phone form is the Base UI Drawer. It installs `view-state.ts` too, for the address.
- Three modes by the screen's width (Δ-196): from 1024 **docked**, its own column after the list (`AppShellPanes`' `auto` column), a 1px `--border` seam, no shadow; from 768 **floating** over the list's end, `--surface-raised`, `--shadow-3`, `--overlay-border`, no backdrop, not modal; under 768 the full-height **Drawer** (Δ-199), modal, a swipe down closes it. A product may force one with `mode`.
- Docked and floating it is `<aside aria-labelledby={title}>` with `data-slot="peek"` and `data-mode`, never `role="dialog"`, so `use-shortcut`'s key-owner guard lets J and K through from inside it. Its `PeekSection`s carry no name of their own, so the peek adds one landmark to the page, not one per section (slice's reading).
- Header, 44: the position ("3 sur 41 · Commandes ouvertes", a polite live region), Previous and Next (ghost icon buttons, tooltips K and J), Open the page (a link with `href`, a button with `onOpenPage`), Copy link (CopyButton; the page's own address by default, which holds `?item=`; `link={null}` hides it), a `more` slot, and Close, always (D-40; tooltip Esc). Words in `fr` and `en`, French by default, from the nearest `lang`.
- Body: `PeekTitle` (the code in mono, then the title, an h2 16/24 semibold, `tabindex="-1"`), `PeekBody`, `PeekSection` (a 1px rule above, a muted 12px h3). Its own accent budget, at most one.
- Focus: a click on a row moves the focus to the peek's title, once the aside is there; Enter or O leaves it on the row and says "Aperçu : <titre>" once, politely. Closed with the focus inside it, the focus goes back to the row's title, also when the body left in the same commit (it remembers the focus was inside until it moved somewhere real); the drawer does it through its `finalFocus`.
- Escape: an open popup first (it took the key), then the peek, the focus back on the row's title, then the ticks (`ListRows` `onEscape={peek.escape}`). Escape inside the aside closes it too.
- Width: `--peek-width` by default (operations `min(50%, max(22rem, 100% - 44rem))`, presentation 20rem), held to 360px at least (`max(360px, var(--peek-width))`, the static `ud-list-detail` too), measured by a hidden probe in the panes. Docked only, on a fine pointer, a `role="separator"` edge (`aria-label="Largeur de l'aperçu"`, `aria-valuemin="360"`, `aria-valuemax="720"`, `aria-valuenow`, a Tab stop): a drag, ArrowLeft wider and ArrowRight narrower by 16 (Shift 64), Home 360, End 720, Enter or a double click back to the default. A set width is held to 360 to 720 and never leaves the list under 22rem; it is kept per person in `localStorage` (`ud-peek-width`), or by the product through `width` and `onWidthChange`.
- A row that leaves the list moves the peek to the next row, else the previous one; an empty list closes it.
- Motion: in on `standard` (16px and opacity, `@starting-style`), out on `fast`; a step swaps the content with none. The motion tokens are 0 under reduced motion.
- **A gap, closed (slice's reading):** presentation's default, 20rem (320), is under the drag's 360 floor, and at 320 the header has no room for its count and its six 44px buttons (Close was pushed out). The plan says "the token's formula by default; drag the left edge from 360 to 720"; the slice holds the default to the floor, so presentation's peek is 360 and the token is unchanged. A question for Kaleb: raise presentation's `--peek-width` to 22.5rem instead.

### D-97 · The record page, the property list and the edit model · `APPROVED` Kaleb, 2026-12-16

Approved by Kaleb 2026-12-16 in the approval tool (`approvals/wave-4.answers.json`; "Alright i just completed the approuvall all is good except for one where i left a comment"), as built. Question 124, option b ("Move \"Title\" to the button's hint", recommended): EditableText takes `labelAs="hint"`, and the record's title passes it, so the heading reads the job's name alone and "Title" is said in the hint.

**Kaleb, undo:** "Apply now, 8s Annuler toast (Recommended)".

Slice 1 published the record's side column, `--record-side-width` (Δ-214). **Rule (built by slice 4, W4-22 to W4-27; plan 3.2 and 3.3 are the planner's reading, the points marked "slice's reading" are slice 4's):**

- **The record page.** `RecordLayout` (in `core`): `RecordHeader`, `RecordSidebar`, `RecordMain`, rendering `ud-record` and its parts (Δ-209). From 1024px the header and the main column, at most `--content-max`, sit beside a sidebar of `--record-side-width`, sticky in the pane, on a 1px `--border` rule; no card, no shadow (D-71). Under 1024px the sidebar folds behind "Détails" (Δ-207). The hot properties sit under the title (the status is the record's one box, D-75); the record's sections are underline tabs.
- **The property list.** `PropertyList`, `PropertyGroup`, `Property`, `PropertyFoot` (in `core`): a `<dl>`, each label 12/16 muted over its value; the value is its control, a full-width ghost trigger 32 high on a mouse from 768px and 44 on touch and under it, its text 14/20; a fact in plain words takes the same height, so the values line up (slice's reading). No row lines (D-70), no card. An empty value names its action, never a dash (the control's placeholder, or `empty` on a read-only one). `readOnly="<reason>"`: plain text and a lock, a 24px ghost button (44 on touch) named "Pourquoi verrouillé" whose Tooltip says the reason (Δ-216). Past 12 properties a Search filters by label, accents aside, through groups ("Aucune propriété ne correspond"). `PropertyGroup` folds through `Disclosure`, open while a search runs. `PropertyFoot`: "Créée il y a 3 jours par Jules · Modifiée hier", each time a `RelativeTime` (Δ-217). A control finds its label through `usePropertyField()`: `EditableText` points `aria-labelledby` at the `<dt>`; a Picker takes the label and says it with its value.
- **The edit model.** A Picker (status, owner, due, payment) applies on pick and closes; the page offers Annuler through `toast.undo` for 8s, then Ctrl or Cmd+Z (Kaleb, Q3, above). Deletes, invoices and money confirm first (D-77, D-81). A text is an `EditableText` (not in `core`: it fires toasts): at rest a button drawn as its text with the ghost hover, named by its label and its value, a hidden hint "Entrée pour modifier" through `aria-describedby`. A click, Enter or F2 edits in an Input (a Textarea when `multiline`) of the same type size, its text selected, the field named by the label. Enter saves (multiline: Ctrl or Cmd+Enter) and returns the focus; Tab saves on the blur and moves on; Escape puts the value back and returns the focus; the keys it takes stop there, so an Escape never closes a dialog around it. An unchanged value saves nothing; an empty `required` one stays in edit, `aria-invalid`, its message under it, and a blur keeps the text. `onCommit(next, previous)` may return a promise: the new value shows at once with a Spinner and `aria-busy` (ban 15), and a second edit waits; a rejection or a throw puts the old value back, calls `toast.error` with the reason and focuses the value. `undo={{ label }}` fires `toast.undo(label(next), () => onCommit(previous, next))` once the save succeeded, never after a refusal. `defaultEditing` starts in edit without taking the page's focus (a new record's title; slice's reading). The keys and the commit live in `edit-core.ts`, plain and installed with it, so a product's own field can run them.
- **The showcase record (W4-27).** `?page=ops-record` is on these parts: the title and the next step are `EditableText` with their Undo; status, owner and payment are ghost Pickers in the sidebar, each with Undo and an activity line; the fake API refuses one owner ("Rosalie is away until Monday"), and the page says so in an error toast while the Picker puts the value back; the invoice is read-only with its reason; methods, quantity, client and contact are plain facts; the foot gives who made it and who changed it last. The activity moved from a card in Overview to its own "Activity" tab, a `Timeline` with a comment box (D-101); the empty "History" tab went. Slice 5 made the due date a `DatePicker` and added a "Pickup time" `TimeField`, and put the trail in `AppShellHeader` with `Breadcrumbs` (W4-29, Δ-210). The page is English, so the fold says "Details".

### D-98 · A dense description list for operations · `APPROVED` Kaleb, 2026-12-16 · amends D-57 (`APPROVED`)

Approved by Kaleb 2026-12-16 in the approval tool (`approvals/wave-4.answers.json`; "Alright i just completed the approuvall all is good except for one where i left a comment"), as built.

No answer of Kaleb's names it: the planner's reading of roadmap spec 13, the home of the facts that leave a row under "E. Show less (Recommended)".

**Rule (built by slice 2, W4-13; DESIGN.md "Listing specifications"):** `DescriptionList variant="dense"` (`data-variant="dense"`): two columns, the label `max-content` beside the value, aligned on their first baseline, 8px between items and 12px between the columns. The label is 12/16 medium in `--muted-foreground`; the value 14/20 in ink. In a container under 20rem (an `@container`), each label stacks over its value, 4px closer. The default variant is unchanged (D-57). Static: `ud-description-list-dense` on `ud-description-list`. The muted 12px label reads 4.5:1 or more on `--card`, the panel card and `--surface-raised`, in both themes (`tests/contrast.test.mjs`, the slice 2 pairs).

### D-99 · Due status and relative time · `APPROVED` Kaleb, 2026-12-16 · takes D-65's overdue tone system-wide

Approved by Kaleb 2026-12-16 in the approval tool (`approvals/wave-4.answers.json`; "Alright i just completed the approuvall all is good except for one where i left a comment"), as built. Question 117, option b ("The year only past 6 months ahead", recommended): a short date shows its year only in another year more than 6 months from today (`showsYear` in `date-core.ts`); a date as far behind reads the same way (lead's reading).

**Evidence:** roadmap spec 18; weeks start on Monday, the owner's GlobalVision decision Q3-12 (roadmap 7.3, item 5). No answer of Kaleb's of 2026-12-12 or 2026-12-13 names the due mark; his labels answer, "E. Show less (Recommended)", fixes where it sits (D-75: "its due date or Overdue").

**Rule (built by slice 1, W4-05 and W4-06):**

- `date-core.ts` (in `core`, no React, no other item; Δ-193) holds the days, the words and the zones. A plain day is a `YYYY-MM-DD` string, never a `Date` at midnight. `dueStatus(day, today, done)` is `none`, `soon` (in 1 or 2 days), `today`, `overdue` or `done`.
- `DueDate` (`due-date`, in `core`): `<DueDate value="2026-12-19" done={false} form="row" | "full" />`, a `<time dateTime>`. Row form: the short date ("ven. 19 déc."), or the status word alone, "Bientôt", "Aujourd'hui" or "En retard" (in English "Soon", "Today", "Overdue"). Full form adds the date after the word ("En retard · ven. 12 déc."). Done drops the status and keeps the date, muted. The accessible text always holds the whole date and the status ("Échéance : vendredi 12 décembre 2026, en retard").
- Tone: overdue takes the warning tone, as D-65 fixed it for the task tool, now system-wide: Badge B (`Badge variant="icon" tone="warning"`, drawn on the `<time>` itself through `asChild`, so its slot stays `due-date`), the tone's fixed icon beside the word (ban 11). Soon and today stay in ink, the plain date muted (planner's reading).
- **A conflict, named, and the slice's reading.** Roadmap spec 18 and plan 3.7 say "Icon and word always": a calendar for a plain date and a clock for soon and today. D-75 (`APPROVED` 2026-12-13) says "A date that is not late, today's included, is plain text" and that plain text carries "No tone, no box, no icon". The slice built the approved rule: only overdue draws an icon (Badge B's warning icon); a plain date, "Bientôt" and "Aujourd'hui" are words alone. The words carry every state, so nothing rests on colour (ban 11). A question for Kaleb in the browser: a clock beside "Bientôt" and "Aujourd'hui", or words alone as built.
- `RelativeTime` (`relative-time`, in `core`): a `<time dateTime title>` with `relativeWords`: `Intl.RelativeTimeFormat(lang, { numeric: "auto" })` up to 7 days ("il y a 3 heures", "hier", "dans 2 jours"), then the date. Tabular figures; one shared minute tick for every mounted RelativeTime. The full date and time sit in `title` and in the accessible text. `focusable` adds a Tab stop and a Tooltip, for a place where the time is the only date shown, such as a record's foot; a feed leaves it off (planner's reading).
- Words: `fr` and `en`, French by default, from the nearest `lang`, as ListRow reads it. The showcase's ops pages are English.
- Static: the generator writes the words; the due mark is `ud-badge ud-badge-warning ud-badge-icon` with Badge B's icon, the time a `<time datetime title>`. No new class.
- **A gap, named (slice's reading).** With no class, a static `<time>` takes its container's colour: muted in a row's meta (`ud-list-row-meta`), as DueDate's plain date is, but ink in a description list, where DueDate's plain and done dates are muted; and "Bientôt" and "Aujourd'hui" go muted in a row's meta, where DueDate keeps them in ink. The workbench's `?component=due-date` shows it: the React "Later" and "Done" rows are muted, their static rows ink. Closing it needs a class (a `ud-due-date` with `data-status`), which plan 3.7 rules out; left for Kaleb's walk-through or slice 5.

### D-100 · DatePicker and TimeField · `APPROVED` Kaleb, 2026-12-16

Approved by Kaleb 2026-12-16 in the approval tool (`approvals/wave-4.answers.json`; "Alright i just completed the approuvall all is good except for one where i left a comment"), as built. Question 121, option b ("Borderless, as in the record", recommended): the peek's due date is a ghost DatePicker. Question 126, option b (recommended): under 768px Effacer sits with the presets, above the month. Question 128, option a: 15 minutes stays. Question 131, option b (start the line with "Try:", recommended): the example line reads "Essayez : demain, ven., 19 déc." ("Try: tomorrow, fri, dec 19"), three forms to type, not one date. He had marked it Later in the tool and corrected it on 2026-12-16: "The date picker was a mistake it was approuved ony thhe record header needs the change."

**Kaleb, GlobalVision Q7:** "Design system adds a time field (Recommended)".

**Cost (W4-01, measured 2026-12-14 by slice 1, Δ-192):** `react-day-picker` 10.0.3 with the `date-fns` `fr-CA` locale and `TZDate` from `@date-fns/tz`: 101.3 KB minified, 24.7 KB gzip. D-76's method: a Vite 8 library build (Rolldown), production, minified, ESM, React, React DOM and `react/jsx-runtime` external, gzip level 9, 1 KB = 1,024 bytes. `DayPicker` alone, without the locale and the zone, is 94.3 KB and 22.6 KB; with `react-day-picker/locale`'s `frCA` (its own labels) instead of date-fns', 102.0 KB and 25.0 KB. `foundations.md` section 3 measured 9.13 at 19.8 KB gzip. Not in `core`: `date-picker` installs it by name.

**DatePicker (W4-17, slice 3, 2026-12-15).** `date-picker.tsx`, not in `core`: react-day-picker 10 inside Base UI's Popover (D-76), with `date-core.ts`'s words, parsing and zones.

- **Value.** `kind="day"` (the default) stores `"YYYY-MM-DD"` or null. `kind="instant"` stores an ISO instant read in `timeZone` (IANA, the page's own by default); a new instant takes `defaultTime` ("09:00"), a changed day keeps its time. `min` and `max` (`"YYYY-MM-DD"`), `disabled={(day) => boolean}` for the days that cannot be chosen (a boolean `disabled` disables the trigger), `required` (no Effacer). `today` for a server render; otherwise today moves at midnight on the shared minute, as DueDate's.
- **Trigger.** The Picker's three looks (chip in a row, ghost in a property column, field in a form), from the classes `picker.tsx` now exports (`pickerTriggerBase`, `pickerTriggerLooks`); nothing else in the Picker changed. It shows "Demain" or "ven. 19 déc."; with `due` the DueDate itself ("En retard · ven. 12 déc." in ghost and field, the row form in a chip); empty "Ajouter une date", or "Ajouter une échéance" with `due`. Its name is the label and the whole date, with the status word when `due` ("Échéance : mercredi 9 décembre 2026, en retard").
- **Popup, 280 wide.** In order: a typed field with what it reads on a live line (`aria-live="polite"`, the field's description: "Essayez : demain, ven., 19 déc." (question 131, b; it read "Par exemple demain, ven., 19 déc."), then "vendredi 19 décembre 2026", "Date non reconnue" or "… : date non permise" in the danger ink); the presets Aujourd'hui, Demain, Lundi prochain, Dans 1 semaine (each off when its day cannot be chosen); the month, Monday first, its cells `--control-height` (32 on a mouse, 44 on touch and under 768px), today bold and ringed in `--border-strong`, the chosen day on the selected role with its boundary as a ring (never the accent), the days around muted, a day that cannot be chosen struck through in the disabled ink; Effacer unless `required`.
- **Keys.** In the field Enter takes the date it reads and closes (a date it cannot read or cannot take stays open); ArrowDown moves the focus to the month. In the month react-day-picker's grid keys: Left and Right by day, Up and Down by week, Page Up and Page Down by month, Shift with them by year, Home and End to the Monday and the Sunday, Enter or Space picks and closes. Escape closes from anywhere and the focus goes back to the trigger. Tab: the field, the four presets, the month buttons, the month (one stop), Effacer.
- **Apply.** At once, as the Picker (Q3, "Apply now, 8s Annuler toast (Recommended)"): when `onValueChange` returns a promise that rejects, the value goes back, the trigger shows the alert mark and a status line says "La date n'a pas été enregistrée."; `onError` hears it.
- **Modal**, as the Picker (D-85): a backdrop takes the press that closes it, so the press never lands on the row under it (slice's reading: the plan names the wave 2 Popover, which is not modal by default). With no Close part Base UI does not trap the focus, so Tab past Effacer leaves the popup, as the Picker's search does.
- **Words** in French and English after the nearest `lang`, every word a prop (`words`, `DATE_PICKER_WORDS`).
- **Gap, for the lead.** `date-core.ts` has the day of an instant in a zone (`dayInZone`) but not its wall-clock time; `date-picker.tsx` computes it with `Intl.DateTimeFormat` (`timeInZone`, private). It belongs in `date-core.ts` beside `dayInZone`, which the brief left to slice 1's file. **Closed on the merge (2026-12-15):** `timeInZone(instant, zone)` moved to `date-core.ts`, exported beside `dayInZone` and read through the same wall clock, tested in `tests/components/date-core.test.ts`; `date-picker.tsx` imports it.

**TimeField (W4-18, slice 3, 2026-12-15).** `time-field.tsx`, not in `core`: a time typed as people write it, read by `parseTime` ("14:30", "14h30", "14 h 30", "1430", "14", "2:30 pm", "midi") and shown by `formatTime` ("14 h 30", "2:30 p.m."). ArrowDown or a press on the field opens the steps (`step`, 15 minutes by default, from `min` to `max`), highlighted on the step nearest the typed or saved time. Enter picks the step the arrows or the pointer moved to, else the typed time; Escape puts the saved time back; leaving the field saves a time it reads. A time it cannot read, or outside `min` and `max`, keeps its text, sets `aria-invalid` and says "Heure non reconnue" or "Entre 7 h 00 et 18 h 00" under the field, in the danger ink. The value is `"HH:mm"` or null; `seconds` writes `"HH:mm:00"` (GlobalVision's shape); `required` puts the saved time back when the field is left empty; `name` adds a hidden input for a form. Triggers `field` (the default) and `ghost`. Under 768px the list opens under the field, never in a drawer, so the field and the keyboard stay in view. The field needs its name from `aria-label`, `aria-labelledby` or a `<label for>`. It replaces GlobalVision's `time-picker.tsx` (two scroll columns) and does not copy it (planner's reading). Built on Base UI's Combobox, not Autocomplete: Δ-204.

### D-101 · The activity timeline · `APPROVED` Kaleb, 2026-12-16

Approved by Kaleb 2026-12-16 in the approval tool (`approvals/wave-4.answers.json`; "Alright i just completed the approuvall all is good except for one where i left a comment"), as built.

**Rule (built by slice 4, W4-26; plan 3.8 is the planner's reading):** `Timeline`, `TimelineDay`, `TimelineItem`, `TimelineHidden`, `TimelineComment` (not in `core`: a product's feed is installed by name), rendering `ud-timeline` and its parts (Δ-209).

- Each day an `<h3>` ("Aujourd'hui", "Hier", "Vendredi 12 décembre", the year when it is not this one; `timelineDayLabel` writes it) over an `<ol>`; each event an `<li>`: a 32px round badge (16 with `condensed`, for a peek) holding a 16px icon in its tone, `aria-hidden`, on a 2px `--border` thread from the first badge to the last (each event draws its piece down to the next); a neutral badge keeps a 1px `--border` edge, since its fill is the page's own tone in operations (slice's reading); then who (600), what changed and when (`RelativeTime`, never a Tab stop in a feed) at 14/20; then its actions (ghost, never the accent). The words carry the meaning, never the icon or its tone (ban 11). No card (D-71), no line between events (D-70): the thread is the only line.
- A day's `<section>` is not named, so a feed adds no landmark per day; its heading is the way through (slice's reading).
- `TimelineHidden`: "4 événements masqués", a button with `aria-expanded` that shows them in place and moves the focus to the first (a `tabindex="-1"` item); pressed again, "Masquer 4 événements", it folds them and keeps the focus.
- `TimelineComment`: the slot for a comment box, on the text column. In a timeline under 28rem the actions drop under the text (a container query).
- Forced colours: the thread keeps `CanvasText`, each badge gets an edge.

### D-102 · AppShellHeader and Breadcrumbs, beside D-52 · `APPROVED` Kaleb, 2026-12-16

Approved by Kaleb 2026-12-16 in the approval tool (`approvals/wave-4.answers.json`; "Alright i just completed the approuvall all is good except for one where i left a comment"), as built. Question 122, option b ("linkAs, as the data table", recommended): Breadcrumbs takes `linkAs`, a component, in place of `renderLink`; free before the release.

The top of a record or a list page in AppShell (roadmap spec 20). A decision of its own beside D-52 (`APPROVED`), which is a presentation page's header and stays as it is.

- **Breadcrumbs (W4-19)**, `breadcrumbs.tsx`, in `core`, no Base UI. `items: { label, href?, menu?, menuLabel? }[]` and `renderLink`, the product's router link (ban 17; a plain `<a>` without it). A `<nav aria-label="Fil d'Ariane">` ("Breadcrumb" in English) around an `<ol>`: the ancestors are muted links, the last item is the page itself, a `<span aria-current="page">` in ink, never a link; an ancestor without `href` is plain text. The separators are drawn by the stylesheet with empty alternative text (`content: "/" / ""`), so a screen reader hears the pages alone. One line: each label is cut with an ellipsis at 16rem. A crumb with `menu` gets a chevron button (`aria-haspopup="menu"`, "Autres vues : Commandes") which the product wraps in its own Menu (`menu: (trigger) => <Menu><MenuTrigger render={trigger} />...</Menu>`), so `core` keeps no Base UI (slice's reading of "opens the product's Menu"). Under 768px only the parent shows, "Commandes" after a back chevron (lucide's ChevronLeft since Kaleb's change on Δ-210; it was the text arrow "← Commandes"), on the touch floor, and the menu chevron hides. It writes the `ud-breadcrumbs` markup, so the React and the static breadcrumbs read the same rules (Δ-205).
- **AppShellHeader (W4-20)**, in `app-shell.tsx`, a name of its own beside D-52's page header. It sits where AppShellToolbar sits, on the same panel top (the card fill, the inline padding, the panel's hover ladder, the rim from md, the header divider), which both now share. A grid: `breadcrumbs`, then `actions` and the page's one `accent` (rule 14) on the first row, its height `--toolbar-height` (44) inside the panel's 1px rim and divider, 46 in all from 768px (open issue 7); a record adds `title` (the page's `<h1>`, `--text-h1`, 20/600 in operations, a node so an editable title can sit there), a `status` before it, a `badge` after it, a muted `description`, and `tabs` (underline Tabs or LinkTabs) whose line replaces the header's bottom rule. Under 768px the accent goes full width under the title (planner's reading); the product folds its actions into "•••" there. AppShellSidebar and AppShellToolbar's own classes are unchanged; AppShellPanes gains the docked peek's column (W4-04) and AppShell `sidebar` (D-103).

### D-103 · The sidebar rail · `APPROVED` Kaleb, 2026-12-16

Approved by Kaleb 2026-12-16 in the approval tool (`approvals/wave-4.answers.json`; "Alright i just completed the approuvall all is good except for one where i left a comment"), as built. Question 129, option a: `full` by default.

W1-12, moved from wave 1's cut line; Ctrl or Cmd+\ is the planner's reading of the roadmap's proposal.

**Rule (built by slice 5, W4-28; DESIGN.md "Layout"):**

- `AppShell sidebar="full" | "rail" | "auto"`, written as `data-sidebar`; `full` stays the default, so no consumer changes width. From 768px `rail` is `--sidebar-rail-width` (4rem) wide; `auto` is full and folds to the rail at 880px or less (Linear). Under 768px nothing changes: the nav opens in its Sheet (D-36). No motion on the fold. `app-shell.tsx` stays a server component: it only writes the attribute.
- One rule set in `css/components.css` draws the rail for the React parts and for `ud-app-shell[data-sidebar]` alike: the shell's column; each nav item its icon, centred in 48px; its label and its count visually hidden (the clip pattern), so they stay its accessible name; the group headings hidden and the groups 8px apart. The shell takes the narrow column; the sidebar's parts fold under any `data-sidebar` ancestor, so a workbench cell can show one item in the rail (slice's reading).
- In the rail a React `NavItem` shows its label and count in a Tooltip on its right, after the tooltip delay on hover and at once on a keyboard focus, never on touch; the item does not point at it (`aria-describedby`), so the name is said once. Outside the rail the Tooltip never opens, and the rail unfolding closes an open one. A `NavGroup` shows its items while folded, open or closed, since no heading is there to open it; it keeps its name (`aria-labelledby` on the hidden heading). Every item in a sidebar that may fold needs its icon.
- `useSidebarMode({ storageKey = "ud-sidebar", defaultMode = "full", initial, onChange })` gives `mode`, `folded`, `setMode` and `toggle`; the stored value is read before the first paint, another tab's change is followed, and `null` stores nothing. The toggle sets `full` or `rail`, so a person's choice leaves `auto` (slice's reading): folded by the width, the toggle opens it full.
- `SidebarToggle` (`folded`, `onToggle`, `controls`): a ghost IconButton, "Réduire le menu" or "Agrandir le menu" ("Collapse the menu", "Expand the menu" in English, from the nearest `lang`), `aria-expanded`, `aria-controls` the sidebar's id, its Tooltip naming Ctrl or Cmd+\, bound through `use-shortcut` (so the keys stand down in a field, a dialog or a menu). The product puts it first in the toolbar or the header with `max-md:hidden`, where the phone's menu button sits. The logo shows its mark while folded (`<Lockup variant="mark">`, the product's own choice).
- Static: `<body class="ud-app-shell" data-sidebar="rail">`, each item's `title` its tooltip (the browser's own, with no script), the groups written `open`: a closed `<details>` keeps its items folded, with no heading to open it (a known limit, in Δ-213).
- `--sidebar-rail-width` leaves `WAVE1_PENDING_HOOKS`, which is now empty. `nav-item` adds `icon-button`, `tooltip` and `use-shortcut` to its registry dependencies, all in `core`.
- The ops pages use it (Δ-210): the toggle first in the header, Ctrl+\, the choice kept per person.

Tests: `tests/components/nav-and-appearance.test.tsx` (the fold by mode and width, the hook, the toggle and its keys, the open group, the tooltip, axe), `tests/e2e/wave4-finish.spec.ts` (the toggle, Ctrl+\, the tooltips on hover and on Tab, the Tab order, kept after a reload, `auto` at 860 and 1000, nothing at 375, the static twin, the matrix rows), the `nav-item-matrix` baseline (two rail rows).

### D-104 · A 24px avatar for rows · `APPROVED` Kaleb, 2026-12-16 · amends D-64 (`APPROVED`)

Approved by Kaleb 2026-12-16 in the approval tool (`approvals/wave-4.answers.json`; "Alright i just completed the approuvall all is good except for one where i left a comment"), as built.

**Rule (built by slice 2, W4-14; DESIGN.md "Listing specifications"):** `Avatar size="sm"`: 24px, its initials 11px (`0.6875rem`). The size for a row's owner and a row's leading image, where 32 made a 44px row look crowded; `md` (32) stays the default and `lg` (40) the record's header. Static: `ud-avatar-sm`. The job queue's owners are `sm` (W4-15). The name always stands beside it; the avatar stays decorative (D-64). Planner's reading: no answer of Kaleb's names the size.

### D-105 · Button `wrap` and icon sizing; `CardDescription` as a block · `APPROVED` Kaleb, 2026-12-16

Approved by Kaleb 2026-12-16 in the approval tool (`approvals/wave-4.answers.json`; "Alright i just completed the approuvall all is good except for one where i left a comment"), as built.

**Kaleb, GlobalVision Q8:** "Yes, before the release (Recommended)" (GlobalVision's Button icon sizing and `CardDescription` markup). **Boutique Q8:** "Design system adds a wrapping size" (the 21 console buttons whose French labels wrap).

**Rule (built by slice 1, W4-07):**

- `Button wrap` (`data-wrap`): with any text size, the height becomes a minimum and the label may take two lines (`whitespace-normal`, `text-wrap: balance`, 6px block padding, centred). A prop, not a size, because Boutique wraps both `compact` and `default` labels (planner's reading of "a wrapping size"). Icon buttons ignore it. Static: `ud-btn-wrap`.
- Button icons, as GlobalVision's copy has them: the button is `shrink-0`; an icon inside takes no pointer events, never shrinks, and is 16px (`size-4`) unless it carries its own `size-*`. The static `ud-btn svg` gets the same 16px default, and its own `width` and `height` attributes no longer size it.
- `CardDescription` is a `<div>` with an `HTMLDivElement` ref, since products put blocks in it (GlobalVision's own copy is a `<div>`, and 54 of its tracked files name it on 2026-12-15). No GlobalVision or Boutique file passes it a ref (searched read-only, 2026-12-14 and again 2026-12-15), so the ref type's move from `HTMLParagraphElement` is a fix, not a break (planner's reading). Static: `ud-card-description`, the same small muted text on any element.

### D-106 · Authority and contained deviations · `APPROVED` Kaleb, 2026-12-16

Approved by Kaleb 2026-12-16 in the approval tool (`approvals/wave-4.answers.json`; "Alright i just completed the approuvall all is good except for one where i left a comment"), as built.

**Kaleb, GlobalVision Q9:** "per project bans need to be revised. The design system has more authority so yes for this". **Kaleb, GlobalVision Q3:** "This is deviation and is accepted because the design system cannot cover it all but it needs to be contained. and clearly show if we can find a way to implement it to the design system then good but each tool might have their own quirks".

**Rule (slice 1, W4-03; DESIGN.md "Authority", AGENTS.md "Changing this repository"):**

- Where a product's own rule conflicts with an approved design system rule, the product's rule is revised to match.
- A tool may keep a small deviation for its own quirks when it is contained (one file or one class), marked at the spot with a `DS-GAP: <what> (<why>)` comment and listed in the product's docs. Whenever the design system can cover it, it moves in, and the mark goes.
- The mark extends GlobalVision's existing `// DS-GAP: <component>` mark with the reason in brackets; an existing mark gains it when its file is next changed (lead's reading).

### D-107 · Show less is a strong default; no data is lost · `APPROVED` Kaleb, 2026-12-16 · amends D-75 (`APPROVED`)

Approved by Kaleb 2026-12-16 in the approval tool (`approvals/wave-4.answers.json`; "Alright i just completed the approuvall all is good except for one where i left a comment"), as built.

**Kaleb, GlobalVision Q6:** "Show less is not a requirement but an incentive so yes most of the time side panel. but no data is lost just as you said".

**Rule (slice 1, W4-03; DESIGN.md "Visual conviction" and "Labels on a row"):** a row shows less most of the time; what leaves it stays one press away, in the peek or the record; no field is dropped. D-75's row (title, status, due date or Overdue, owner) is the default, not a ceiling a product may never pass.

### D-108 · Task rows follow the app-wide density · `APPROVED` Kaleb, 2026-12-16 · amends D-65 rule 11 and D-69's line (`APPROVED`)

Approved by Kaleb 2026-12-16 in the approval tool (`approvals/wave-4.answers.json`; "Alright i just completed the approuvall all is good except for one where i left a comment"), as built.

**Kaleb, GlobalVision Q2:** "Yes, ECHELON follows it". The migration plan's pick (a), task rows outside the density, is overturned.

**Rule (slice 1, W4-03):** `--task-row-height` follows `--row-height`: 44, 36 under `data-density="compact"` (or a product's compact default) on a mouse from 768px; touch and widths under 768px keep 44 (ban 20). `tokens/udesign.tokens.json` `scenario.task.row-height` is `{hook.row-height}`, written `var(--row-height)` in the scenario block, so it resolves where the region sits; it was the literal 44. DESIGN.md task rule 11 says so. Shown on `?page=task` with Density Compact.

### Derived (wave 4)

**Δ-192 · react-day-picker 10.0.3 installed; its cost (plan Δ-179, W4-01).** `APPROVED` Kaleb, 2026-12-16 A devDependency, as TanStack is: `react-day-picker` `^10.0.3`, which brings `date-fns` (4.4.0 installed) and `@date-fns/tz` (1.5.0). Not `@daypicker/react`, a wrapper that depends on it: GlobalVision already names `react-day-picker`, so one package moves from 9 to 10 (planner's reading). The cost is in D-100: 24.7 KB gzip with the `fr-CA` locale and `TZDate`. `scripts/test-registry.mjs` holds `core` free of `react-day-picker`, `date-fns` and `@date-fns/tz`: no core file imports them and core installs none of them.

**Δ-193 · `date-core.ts`, the dates with no React (plan Δ-180, W4-05).** `APPROVED` Kaleb, 2026-12-16 In `core`, installed beside `due-date` and `relative-time` (and `date-picker` in slice 3), plain: no React, no other item, no library. Plain days as `YYYY-MM-DD`. `parseDay(text, today, lang)` reads French ("aujourd'hui", "demain", "après-demain", a weekday or its abbreviation for the next one, today excluded, "lundi prochain", "19 déc.", "19 décembre", "19/12", day first, ISO, "+3j", "+2s", "+1m", "dans 3 jours") and English ("today", "tomorrow", "mon", "next monday", "Dec 19", "19 Dec", "12/19" month first, ISO, "+3d", "+2w", "in 3 days"); a date with no year takes the nearest occurrence (planner's reading). `formatDay` ("ven. 19 déc.", "Fri, Dec 19", the year when it is not this year) and `formatDayLong` ("vendredi 19 décembre 2026"). Weeks start on Monday (`weekStart`, `addDays`, `addMonths`). `dueStatus`. `relativeWords(instant, now, lang)`. `parseTime` ("14:30", "14h30", "14 h 30", "1430", "14", "2:30 pm"), `formatTime` ("14 h 30", "2:30 p.m."), `timeSteps(step, min, max)`. Instants by zone with `Intl` only: `dayInZone(instant, zone)` and `instantAt(day, time, zone)`, tested across America/Toronto's changes of hour. Bad input gives `null`, never a throw.

**Δ-194 · The showcase body is Geist (plan Δ-181, W4-08).** `APPROVED` Kaleb, 2026-12-16 `showcase/src/index.css` sets the page body in `--font-body`, the interface face, where it read `--font-display`: in `presentation` every text that set no face of its own (an ops page's body, a button's label, a toast) was Montserrat, against DESIGN.md "Typography" ("Geist carries interface text, buttons included"). Headings keep `--font-display`: the shipped helpers (`.ud-display`, `.ud-h1` and their kin) set it, but many of the showcase's own headings (the print page's title, its section headings) set no face and inherited it from the body, so the plan's "headings keep it by their own rules" did not hold. The slice gives those preview headings (`.preview-heading h1`, `.section-heading h2`, `.collection-toolbar h2`) `--font-display` in their own rule. A global heading rule was tried and dropped: the workbench, the task tool and the matrices set Geist on a container, and their headings inherit it, so a rule on every heading would have moved them to Montserrat (slice's reading). Operations does not change: its two faces are both Geist. From wave 2's "Later" list.

**Δ-195 · One due mark in the showcase (plan Δ-182, W4-06).** `APPROVED` Kaleb, 2026-12-16 The showcase had three that disagreed: the queue's row ("Overdue, Dec 9" in Badge B), the production table's cell (the date, then "Overdue" in Badge B) and the task tool's mark (a clock and "en retard"). The queue's `DueDate` (`OpsQueue.tsx`, imported by `OpsRecord.tsx`) now wraps the registry one with the same name and props: the row form in a row ("Overdue", "Today", "Soon" or "Fri, Dec 18"), the full form in the peek and the record ("Overdue · Wed, Dec 9"). The table's cell and the task tool's mark are left for slice 5's integration, whose baselines they move (slice's reading: slice 1's expected baselines are the queue and the record only). The production table's cell (`OpsTable.tsx` `Due`) and the task tool's mark (`task-tool/parts.tsx` `DueMark`) were not moved in wave 4 (their baselines); carried to wave 5.

**Δ-196 · The peek's modes by width (plan Δ-183, W4-11).** `APPROVED` Kaleb, 2026-12-16 (Questions 118, 127 and 130, option a each: as built.) (planner's reading) From 1024 docked, from 768 to 1023 floating over the list's end, under 768 the full-height Drawer. The middle mode departs from roadmap spec 9's right Sheet: a Sheet is modal, and J and K must keep moving the list behind it. The floating panel is `absolute` in `AppShellPanes` (its containing block, Δ-214), so the list keeps its whole width under it and stays live. Built in `peek.tsx` (`usePeekMode`, through `matchMedia`, so a frame or a zoom answers as a window does; `peekModeFor` in `peek-core.ts` holds the breakpoints).

**Δ-197 · `?item=` and history (plan Δ-184, W4-10, W4-11).** `APPROVED` Kaleb, 2026-12-16 (planner's reading) `peekAddress(address, { param, back })` in `peek-core.ts`, on view-state's `AddressAdapter` (`browserAddress` or `memoryAddress`): `?item=<id>`; opening a closed peek pushes an entry, so Back closes it at every width; a step (J, K, Previous, Next, the follow) replaces; Close goes back when the entry is the peek's own and nothing else in the address changed, else it takes the param off in place (a deep link, or a filter changed while it showed: Back then keeps the filter, slice's reading). Back or Forward from outside clears its claim. `usePeek({ ids, address, onOpenPage })` holds it through `useSyncExternalStore`; `address={null}` keeps it in memory (a workbench, a test). A deep link opens it on load. The showcase queue opens J-2418 from 1024px when the address names no item, and writes it with a replace, so Back leaves the page, not the peek (plan's reading, W4-15).

**Δ-198 · Space ticks; Enter on the peeked row opens the record (plan Δ-185, W4-11).** `APPROVED` Kaleb, 2026-12-16 (planner's reading) Space keeps ticking (D-88). `usePeek`'s `openFromRow(id, event)` reads the click a ListRow passes to `onOpen` (it now receives it; a key's click has `detail` 0): from a key on the row the peek already shows, it calls `onOpenPage` (the full record); from a key on another row it opens the peek and says the title; from a press it opens the peek and focuses its title. A second press on the row it shows does not open the page. `ListRow`'s `onOpen` gaining its event is additive: a handler with no parameter is unchanged.

**Δ-199 · Drawer `size="full"` (plan Δ-186, W4-09).** `APPROVED` Kaleb, 2026-12-16 (planner's reading) `DrawerContent size="full"` (`data-size="full"`): the screen's whole height less the top safe area (`calc(100svh - env(safe-area-inset-top))`), no width or height cap; the handle, the swipe and the corners as the default drawer. `bodyClassName` reaches the inner scroll area, so the peek lays out its own padding and a sticky header. The default (85svh) is unchanged. The peek's phone form.

**Δ-200 · The queue on the Peek (plan Δ-187, W4-15).** `APPROVED` Kaleb, 2026-12-16 `OpsQueue.tsx`'s own `JobPeek` (a pane from 768, a full-screen Sheet below) is replaced by the registry `Peek` through `usePeek`, last in `AppShellPanes`. Its body: `PeekTitle` with the code, the status and owner as ghost Pickers (applied at once with the 8s undo toast, D-77), the next step and its one accent, the facts that left the row (Kaleb, labels: "E. Show less (Recommended)"; D-75) in the dense list (D-98): client and contact, methods, quantity, sizes, the full due form, payment; then the last four activity lines. Its "•••" holds Archive and Delete (Delete confirms first, D-81), so the actions that take a job away are in the peek as well as the row's menu (D-78). The rows' owners are the 24px avatar (D-104); the owner column is 8px narrower. The exports `OpsRecord.tsx` imports keep their names and props (`DATA`, `DueDate`, `JobStatus`, `Person`, `OpsSidebar`, `OpsPhoneNav`, `methodWords`, `MUTED`, `NUM`, `SMALL`, `FAKE_DELAY`); `Person` gains an optional `size`. `ops-queue.css` loses `.oq-peek-sheet`. The highlight follows the peek's item (Back, Forward, Previous, Next) and the peek follows the highlight (J, K).

**Δ-201 · Shift+F10 and the marked row (plan Δ-188, W4-16).** `APPROVED` Kaleb, 2026-12-16 (planner's reading) (amends D-78) A ContextMenu opened by Shift+F10 or the menu key highlights its first enabled item, as a keyboard-opened menu does (WAI-ARIA menu button), by focusing it when the popup mounts; a right click and a long press highlight nothing, as before. The ListRow it acts on carries `data-menu-open` while it is open, so it keeps its hover tone under the menu (`ud-list-row`); the mark goes when the menu closes. The trigger tells the two apart by its own key event's mark, or a `contextmenu` whose `pointerType` is empty. In a list whose long press ticks (`data-long-press="select"`, W4-34), a touch's long press is the list's, and Base UI's own long press and the browser's menu stand down there; a right click and the keys still open the menu.

**Δ-202 · `ud-list-detail`, `ud-description-list-dense`, `ud-avatar-sm` (plan Δ-189, W4-12 to W4-14).** `APPROVED` Kaleb, 2026-12-16 (planner's reading) The static twins. `ud-list-detail`: `ud-list-detail-list` beside `ud-list-detail-panel` (an `<aside>`, sticky at the pane's top, at most the screen's height, scrolling alone, `--peek-width` wide behind a 1px seam) from 1024px; under 1024 the item stacks under the list. The open item comes from the server (`?item=`) or, on a plain file, from `:target`: each item is an `<article id tabindex="-1">`, the targeted one shows, else the first; the open row's title carries `aria-current="true"`. No script. `examples/static-catalog.html` "Suivi des commandes" shows it with two orders, `data-lead` rows with `ud-avatar-sm` leads and `ud-description-list-dense` facts. `ud-description-list-dense` and `ud-avatar-sm` are D-98's and D-104's twins. The MIRROR in `tests/component-css.test.mjs` names them under `peek`, `description-list` and `avatar`.

**Δ-203 · The DatePicker's phone form and typed words (plan Δ-190, W4-17).** `APPROVED` Kaleb, 2026-12-16 (Question 131, option b: the example line starts with "Essayez :" ("Try:"); Kaleb marked it Later, then wrote, 2026-12-16: "The date picker was a mistake it was approuved ony thhe record header needs the change.") Under 768px the DatePicker opens in the Picker's own phone form: the same Base UI Popover, positioned on the bottom edge by `overlayPhoneSheet` (D-80), full width, its handle on top, the days 44 high. The plan says "a bottom Drawer"; the Picker's phone form is not the Drawer component but a sheet on the same popup, so one tree serves both widths and the focus, the keys and the backdrop stay the same (slice's reading). The width is read when it opens, and under 768px the focus goes to the month's day, not the field, so the phone keyboard does not cover the month (planner's reading); the field is one tap away. The typed words are `date-core`'s `parseDay` with today and the language: "aujourd'hui", "demain", "hier", a weekday ("ven.", "lundi", the next one), "19 déc.", "19/12", "2026-12-19", and their English forms. A day it reads but cannot take says so ("lundi 1 février 2027 : date non permise") and Enter does nothing.

**Δ-204 · TimeField's shape (plan Δ-191, W4-18).** `APPROVED` Kaleb, 2026-12-16 The plan builds the TimeField on Base UI Autocomplete, as the command menu. Autocomplete has no selected item, so its list cannot open highlighted and scrolled on the step nearest the time; the TimeField is built on Base UI's Combobox (the engine Autocomplete wraps) with its value set to the nearest step and the list never filtered, so the list opens on that step and the arrows start there (slice's reading). The typed text stays the person's: the Combobox's own input changes are taken only when they are typing or pasting, Enter picks a step only after the arrows or the pointer moved to it (else it saves the typed time), and Escape on a closed list puts the saved time back instead of clearing it. A time outside `min` and `max` is invalid as a text it cannot read is, and says the range. The list wears the Combobox's surface and item classes (`comboboxSurfaceClasses`, `comboboxItemClasses`, `tapSelects`), so a step looks and presses as a Combobox option. `open`, `defaultOpen` and `onOpenChange` hold the list open where a page needs it (the workbench frames).

**Δ-205 · `ud-breadcrumbs` (plan Δ-192, W4-19).** `APPROVED` Kaleb, 2026-12-16 (Question 122, option b: `linkAs` in place of `renderLink` (D-102).) The static twin of Breadcrumbs, CSS only, in `css/components.css`: `<nav class="ud-breadcrumbs" aria-label="Fil d'Ariane"><ol><li><a href>…</a></li>…<li><span aria-current="page">…</span></li></ol></nav>`, the markup the React Breadcrumbs writes. The links are muted, `--interactive-hover` and `--interactive-pressed` behind them on hover and press, the page itself in ink at `--fw-medium`; each label is an inline block whose line is `--touch-target-min` (32 on a mouse in operations, 44 on touch and under 768px), cut with an ellipsis at 16rem (an inline block, not a flex box, so the ellipsis shows). The separator is `li + li::before { content: "/" / "" }`. Under 768px only `li:nth-last-child(2)` shows, its label after lucide's ChevronLeft, a 1rem mask in the text colour and CanvasText under forced colours (Kaleb's change on Δ-210, 2026-12-16; it was the text arrow `content: "←" / ""`). `ud-breadcrumbs-menu` is the chevron (a mask of lucide's chevron-down, painted CanvasText under forced colours, with its press, `[aria-expanded="true"]` and focus ring), hidden under 768px; a static page links its sibling views instead and leaves it out. Under forced colours the page itself is underlined, since its ink alone would not show. `ud-breadcrumbs-menu` is in `PRESSED_CLASSES`. `examples/static-catalog.html` shows it; `tests/components/header.test.tsx` checks that the React markup is the catalog's.

**Δ-206 · `static-product.html` (closes Δ-116) (plan Δ-193, W4-21).** `APPROVED` Kaleb, 2026-12-16 (Question 123, option a: as built.) Kaleb: "Build it in wave 4 (Recommended)". `showcase/static-product.html`, fr-CA, presentation profile: a product page of the Selection System on shipped static parts only, after `generate_selection.py`'s structure (UDesign Pages, read only): `ud-page-header` with `ud-lockup` and one ghost action, `ud-breadcrumbs`, the gallery (`ud-gallery`, the plain-JS build), the colours as a swatch `ud-choice-group` (one that cannot be had, with its note), the sizes as a button `ud-choice-group`, the size guide in a `ud-dialog`, "Retirer de la sélection" with its undo toast ("Retiré de la sélection", Annuler for 8s, D-77), `ud-copy` for the page's link, the details in the presentation `ud-description-list` (D-57), the measures in a `ud-table` of figures, the other products as `ud-product-tile`s with their filters in a `ud-sheet`, and `ud-contact-footer`. Placeholder data, no price. It links `/dist/tokens.css`, `/dist/ud-static.js` and `/dist/ud-gallery.js`, and Swiper's bundle and stylesheet from `/vendor/swiper/`, which the gallery runs on, as `showcase/static-gallery.html` loads them (slice's reading: Swiper is the gallery's own dependency, D-54, not another script of the page). It also links `/src/fonts.css`, the showcase's own fonts; a product links its own. Two inline scripts (slice's reading of "no other script"): one wires the page's own action, `udStatic.toast.undo` on "Retirer de la sélection", as the static catalog's does, since `ud-static.js` has no declarative undo; one, marked showcase only, reads `?theme=dark` so the page can be reviewed dark. If "no other script" is meant strictly, `ud-static.js` needs a declarative undo trigger, a decision of its own. `tests/e2e/static-product.spec.ts` with its Firefox and WebKit twins: axe in both themes at 1440 and 375, no sideways scroll, the scripts it loads, the breadcrumbs' phone rule, the choice keys, the gallery's arrow keys, the dialog's and the sheet's focus, and the toast's Annuler. Closes Δ-116.

**Δ-207 · The record's breakpoints and "Détails" (plan Δ-194, W4-23, W4-24).** `APPROVED` Kaleb, 2026-12-16 (Question 125, option a: as built.) (planner's reading, built by slice 4) The record answers the window, not its pane: from 1024px the sidebar sits beside the main column, always open, its fold's heading hidden. Under 1024px it comes after the header as a `Disclosure`, "Détails" ("Details" in English): open from 768 to 1023px, closed under 768px, so a phone reaches the record's body first. A person's own fold holds until the width crosses 768 or 1024, where the default for the new width comes back (slice's reading); `open` and `onOpenChange` let a page keep it. The sidebar comes before the main column in the document at every width, right after the header, so a keyboard reaches the properties after the title (slice's reading). `--content-max` and `--record-side-width` leave the screen hooks: `ud-record` reads both, and in presentation, where `--content-max` is `none`, the record takes the pane.

**Δ-208 · Steps and Disclosure in React (closes Δ-155's move) (plan Δ-195, W4-25).** `APPROVED` Kaleb, 2026-12-16 (built by slice 4) `Steps` and `Disclosure`, in `core`, render the markup of `ud-steps` and `ud-disclosure` exactly (Vitest compares the nodes, `data-slot` aside), so they read one stylesheet. `Steps` takes `steps` (labels, or `{ label, href }` for a step one may go back to) and `current`; it holds no state and renders on a server. `Disclosure` is a native `<details>` and `<summary>`: `defaultOpen`, or `open` and `onOpenChange` read from the `toggle` event; the toggle a browser fires as an open `<details>` mounts is no change, and a toggle the page does not take goes back. Both leave `STATIC_PATTERNS` and `STATIC_ONLY` for MIRROR and `PAGES_BY_BUILDER`; their workbench pages gain React rows. The press screen's hand-made stepper (`OpsFloor.tsx`) is `Steps` now: the current step is told by its filled tag and its 600 label, a done step by its check; its "Done", "Now" and "To do" words went with it (the Shop Floor is rebuilt from a prompt later, Kaleb).

**Δ-209 · `ud-record`, `ud-timeline` (plan Δ-196, W4-24, W4-26).** `APPROVED` Kaleb, 2026-12-16 (planner's reading: roadmap row 19 says no static timeline; the markup is a list with no behaviour, so it ships) CSS only, no script. `ud-record` with `ud-record-header`, `ud-record-side` (an `<aside>`) and `ud-record-main`: the grid of `RecordLayout`; under 1024px the side stacks open after the header, with no fold. `ud-timeline` with `ud-timeline-day`, `ud-timeline-items`, `ud-timeline-item`, `ud-timeline-badge` (`data-tone`), `ud-timeline-body`, `ud-timeline-text`, `ud-timeline-who`, `ud-timeline-time`, `ud-timeline-actions`, `ud-timeline-more` (an event's longer text), `ud-timeline-hidden` and `ud-timeline-toggle` (in `PRESSED_CLASSES`), `ud-timeline-comment`, and `data-condensed`. The React `Timeline` renders the same classes. `examples/static-catalog.html` shows both, in French: a client's order and its activity.

**Δ-210 · The ops pages on the header and the rail (plan Δ-197, W4-29).** `APPROVED` Kaleb, 2026-12-16, with his change applied: on the record's phone trail he wrote "Yes but the arrow icon is not a propre i on it doesnt look good" (w4-record-top), so the text arrow before "Job queue" is now lucide's ChevronLeft, a 1rem mask in `ud-breadcrumbs` that the React and the static trail share. Question 121, option b: the peek's due date is borderless. (planner's reading, with the slice's readings marked) `ops-record` and `ops-queue` put the parts of this wave together.
  - **The record:** `AppShellHeader` replaces the toolbar and its hand-made breadcrumb: the trail "Production / Job queue / J-2431" (the queue a real link, followed through the showcase's router; "Production" plain text, no page of its own), the "•••" menu as the actions, the next action as the one accent, the title as the `h1` (EditableText), the status as the badge, the client and the due date as the description. On a phone the trail reads "Job queue" after the back chevron (it read "← Job queue" until Kaleb's change). Copy link stays in "•••", not a second button beside it (slice's reading of show less); the record's tabs stay in its main column, beside the properties, not in the header (slice's reading: the header's tabs would run over the sidebar). In the properties the due date is the DatePicker (`ghost`, `due`, `required`, the job's done status) and a new "Pickup time" is a TimeField (09:00 to 17:00 by 30 minutes, the preview's sample hours), both applying at once with Annuler and an activity line.
  - **The queue:** `AppShellHeader` with the trail "Production / Job queue" from 768px and the search and the filters in its accent slot, so the desk keeps one 44 row (the search is 10rem from 768 to 1023px and 14rem from 1024, so at 768 the trail keeps "Job queue" whole; slice's reading); the page's `h1` carries the same words for a screen reader there (`md:sr-only`) and shows on a phone, where the trail would only say "Production", a page that does not exist (slice's reading). The peek's due date is a DatePicker (ghost since question 121, b; built as a `chip`) among the hot properties and leaves the dense facts (shown once); its activity is the condensed Timeline, its days `h4` under the section's `h3`.
  - **The rail on both:** `useSidebarMode()` and the toggle first in the header, Ctrl+\ too; the sidebar shows the logo's mark while folded. `ops-table` and `ops-floor` keep the full sidebar, so their baselines do not move.
  - **Fixed on the way:** EditableText's value was capped at its container's width although its margins pull it 1rem wider, so a title sized by its own text wrapped one word early; the cap is now `calc(100% + 1rem)` (`editable-text.tsx`).
  - The dead `.oq-record*` rules of `ops-queue.css` and the unused `.or-head` rule are gone; the activity helpers moved to `showcase/src/pages/ops/activity.tsx`, shared by the record and the peek.
  - Tests: `record.spec.ts` (the trail and its phone form, the due date typed "demain", a preset and the month's keys with Undo, the pickup time, axe with the DatePicker open in both themes), `peek.spec.ts` (the due chip by typed day, preset, keys and Escape; the condensed Timeline). The queue's top moved from `app-shell-toolbar` to `app-shell-header` in `filters-and-views`, `wave1-answers` and `wave1-finish`.

**Δ-211 · Toasts into the confirm's slot (plan Δ-198, W4-30).** `APPROVED` Kaleb, 2026-12-16 (slice's reading) Wave 2's review asked that toasts already on screen move into an opened ConfirmDialog's slot and its Tab order, and that only toasts with Undo move. The first half was already true: the Toaster's container moves into the topmost open host's toast slot (W2-19), toasts on screen with it, and the slot sits inside the dialog, so Annuler is a Tab stop of the confirm's own trap. A test now holds it (`toast-and-confirm.test.tsx`: an Undo toast shown before the confirm opens moves into it, Tab reaches its Annuler, Enter undoes, and the Toaster goes back to `<body>` when it closes). The second half is not built: every toast moves, since a toast left behind an inert page can be neither read nor closed, and splitting them needs a second sonner Toaster. No registry code changed.

**Δ-212 · Dashboard and Analytics (plan Δ-199, W4-31).** `APPROVED` Kaleb, 2026-12-16 (planner's reading) Dashboard's client cells are plain text (D-75: the status is the row's one box; the entity colours were a second one), on the desk table and the phone cards, and its "Responsive collection" eyebrow, a component's name, is gone: the heading names the work. Analytics' "Tooltip surface" is now the chart's own tooltip, drawn from `--data-tooltip`, labelled as such ("The chart's tooltip"), with a caption that says a control's name shows in the registry Tooltip. The `tooltip` workbench page shows the two side by side ("Beside the chart's tooltip"), and `responsive-collection` gains a "Desk, 1024px" frame beside its "Phone, 375px" one, the pair. The unused `.entity-label` rule left `showcase/src/index.css`.

**Δ-213 · Tests, forced colours, engines, open issues (plan Δ-200, W4-32).** `APPROVED` Kaleb, 2026-12-16 (Question 126, option b: Effacer sits with the presets under 768px (D-100).) (planner's reading)
  - **Engines:** `wave4-engines.ts` runs the peek docked at 1280, its full-height drawer at 375, the peek's due chip (typed day, preset), the record's due date on the phone's bottom sheet, and the pickup time at 1280 and 375, in Chromium, Firefox and WebKit (`wave4-engines-<engine>.spec.ts`).
  - **Forced colours** (`forced-colours.ts`, Chromium and Firefox; WebKit paints no forced palette, a named skip): the docked peek's 1px seam keeps a system colour; in the month the chosen day is Highlight and today keeps an outline, not the shadow the palette drops; the read-only lock is drawn in a text colour.
  - **Reduced motion** (`wave4-finish.spec.ts`): the peek and the DatePicker's popup have no transition; the fold has none at all.
  - **axe:** every wave 4 workbench page (peek, date-picker, time-field, breadcrumbs, app-shell-header, due-date, relative-time, nav-item, app-shell), the page and each frame, in operations light and presentation dark; both ops pages at 1440 and 375 in both themes with the rail folded on a desk. The record's parts are in `record.spec.ts` and `workbench-coverage.spec.ts`.
  - **Older checks moved on (slice's reading):** `command-menu.spec.ts` points at a row before it ticks it (W4-34); `workbench-shell.spec.ts` measures the work panel on the production table, which keeps AppShellToolbar (W4-29); `workbench-controls.spec.ts` counts the NavItem rail rows and passes over a control that draws no box at 375 (W4-28); `press.spec.ts` gives a disabled control's nearest focusable ancestor the focus before the press, since that focus turned the label of Button's "icon and label" block from LCD to grey antialiasing, 165 pixels read as a press (W4-07). `command-menu.test.tsx`'s failing source waits for the test, so its Searching row no longer races the Retry row under the full suite's load (it failed in 2 of 3 full runs since slice 3).
  - **Known gaps, written as `test.fixme` at the end of `wave4-finish.spec.ts`, never hidden:** a static rail's closed `<details>`; the static rail's title tooltip (the browser's delay, no keyboard); no static twin for DatePicker and TimeField; Clear below the fold of the phone's sheet; dark presentation's today ring at 2.82:1; WebKit's forced palette; Firefox under Playwright's touch emulation sometimes sends a fresh page's first tap with no click after it, so the engines' drawer test taps again (not seen on a device, not confirmed on one); `workbench.spec.ts` "a forced cell shows the real state: focus visible, the accent" 48 pixels off against 16 since `fc1bbec`.

**Δ-214 · `--record-side-width` and the peek's column (W4-04).** `APPROVED` Kaleb, 2026-12-16 (slice 1's own) A token hook, `--record-side-width`, 18.5rem (296px, inside spec 13's 280 to 320) in both profiles, published for slice 4's `RecordLayout`; until it lands it is a screen hook, read by the showcase record's property column (`.oq-record-side`, which was a literal 18rem, so the column is 8px wider at 1440). `AppShellPanes` is `relative` (the floating peek's containing block, D-96) and, from 768px, gives a docked `[data-slot=peek][data-mode=docked]` child an `auto` column after the list's `minmax(0,1fr)`, so the peek sizes itself from `--peek-width` or its stored width. The rule is a `:has` selector, so it wins over a page's own `md:grid-cols-*` while a docked peek is a direct child (slice's reading: slice 2's Peek is the only writer of that slot).

**Δ-215 · No check at rest; a long press selects on touch (W4-34).** `APPROVED` Kaleb, 2026-12-16 (Question 119, option a: as built.) (slice 2's own, numbered on the merge) · amends D-78 (`APPROVED`), D-86, D-87, D-88 and Δ-160. **Kaleb, 2026-12-14, his review of `wave-3-approval.md`:** "the checkboxes  deefault dont appear. they use horizontal space and really breaks the view on hthe mobile ops queue for example so we need to fix so long click to select then checkboxes appear i guess and when checkboxes appear dont full break the viewe like now its all seperate using too much vertical rest is fine". **Numbering, named:** the brief called this "W4-17", which the plan gives slice 3's DatePicker; slice 2 wrote "W4-34", and the merge numbers it W4-34, after the plan's last item, W4-33 (lead's reading).

**Rule (built by slice 2; DESIGN.md "Lists and rows"):**

- At rest no check shows and none keeps room: `ud-list-row-check` is out of the flow and transparent, with no pointer events, but stays in the accessibility tree, so a screen reader still ticks a row and X and Space still tick it.
- On a mouse from 768px (`hover: hover`, `pointer: fine`) the row pointed at or holding the keyboard's focus shows its check; the room opens on the whole list while the pointer or the keys are in it, so moving from row to row moves no title. Once one row is ticked (`data-ticking`, or a checked box in a static list) every check shows. A row with a leading icon or a 24px avatar (`data-lead`, `ud-list-row-lead`) swaps it with the check in the same box, so its title never moves; a row with none opens the check's room at its start, 30px. Stacked (a list under 40rem), a row with a lead sets its meta under the title's text, 16px plus 8px in (24 plus 8 for an avatar), so the check, centred on the row, covers no text (slice's reading). A custom check (the task tool's tick) is the row's own control and always shows. The box fades in on `fast`; the room opens at once (slice's reading of "dont full break the viewe": no layout animation).
- On touch and under 768px (a touch or pen, or a mouse in a window under 768px): a **long press** on a row, 500ms without moving more than 8px, ticks it and enters **selection mode** (`ListRows` `data-selecting`, `selecting`, `defaultSelecting`, `onSelectingChange`). The row shows the pressed tone while held (`data-pressing`); a move, a scroll (`pointercancel`) or an early lift is an ordinary tap that opens the row. The click after a long press and the browser's own menu are swallowed; ContextMenu's own long press stands down in such a list (Δ-201). In selection mode every check shows and a tap toggles a row instead of opening it; a key still opens. The mode ends when the ticks clear (the bulk bar's Clear, an action), on Escape, and on Back: entering it pushes a history entry of its own (the same address, a mark in `history.state`), so a phone's Back leaves the mode and clears the ticks; leaving it another way takes the entry back off. `longPress={false}` and `selectionBack={false}` turn either off (slice's reading of "long click to select then checkboxes appear").
- A stacked row is shorter, its height the same with or without the checks (Kaleb: "using too much vertical"): narrow, the controls' 44px touch target reaches 7px into the row's padding above and below (`margin-block: min(0, (text-sm-leading + space-3 - control-height) / 2)`), so the operations queue's phone row is 70px, from 84, its press still 44 high.
- Static twin: `ud-list-row-check` hides the same way and shows on `:hover` or `:has(:focus-visible)` on a mouse from 768px and on every row once one is `:checked`. A static page has no long press, so on touch and under 768px a static list (`.ud-list-rows` without `data-slot`) always shows its checks, with their room: a known limit, written in DESIGN.md.
- Amends D-86 (the check "sits on top and works in place" still holds once it shows), D-87 (the ticks now also enter and leave selection mode), D-88 (Escape also ends selection mode) and Δ-160 ("the check shows under 768px": now only in selection mode).

**Δ-216 · A read-only value's reason on touch (W4-23).** `APPROVED` Kaleb, 2026-12-16 (slice's reading) A Tooltip never opens on touch, so the lock is also a button with `aria-expanded`: a press shows the reason under the value, a second press hides it. The Tooltip stays for hover and keyboard focus. The lock is 44px on touch and under 768px, 24px on a mouse from 768px.

**Δ-217 · The record's foot times are Tab stops on a mouse only (W4-23).** `APPROVED` Kaleb, 2026-12-16 (slice's reading) Plan 3.2 makes the foot's times focusable, a Tab stop with a Tooltip. On touch and under 768px a Tooltip never opens and a 16px line under a 44px target is a small target (ban 20, `pages.spec.ts`), so there the time is text, its whole date in its title and its accessible text. From 768px with a fine pointer it is the focusable `RelativeTime`.

**Δ-218 · Wave 4 after the skeptic.** `APPROVED` Kaleb, 2026-12-16 (fix's reading, from the skeptic's confirmed list, 2026-12-15) · amends Δ-195, Δ-204 and Δ-215.
- TimeField (amends Δ-204): typing never opens the list, and typing in an open list shuts it. A list opened by typing highlighted nothing, so the next ArrowDown went to the first step and Enter saved it in place of the typed time. ArrowDown or a press opens the list on the step nearest the typed time. The field's own `onChange` keeps Base UI out of plain typing, since Base UI marks a typed query and a list it opens later then highlights nothing; during IME composition Base UI keeps its handler and its open is refused.
- The long press (amends Δ-215): `ListRow` listens on the whole row in the capture phase, so a long press on the status or owner Picker, or on "•••", ticks the row and opens nothing (a Picker stops its own pointer events from reaching the row, and opens on the mouse down a touch sends as it lifts, which the row now swallows with the click; a key's click, `detail` 0, always goes through). A mouse press on a control under 768px stays the control's. In selection mode a row's controls and its "•••" take no pointer (`.ud-list-rows[data-selecting]`), so a tap anywhere on a row toggles it; the bulk bar holds the actions there. The no-callout and no-select rule covers the whole row on touch.
- The peek's due chip (amends Δ-195): `DatePicker` gains `dueForm` (`"row"` or `"full"`; by default `"row"` on a chip, `"full"` otherwise), and the queue's peek passes `"full"`, so its chip reads "Overdue · Wed, Dec 9", as Δ-195 says the peek shows the full form.
- The peek's "•••" closes onto the list as the row menu does: Archive on the next row's title, Delete on the job's row (the confirm then closes onto it, or onto its neighbour once deleted), Escape back on "•••".
- Forced colours: the row the peek or `ud-list-detail` shows (`aria-current`) takes a Highlight frame inside the row, at the focus ring's width, since its hover tone is a fill the palette drops (Δ-118).
- A `PropertyGroup`'s fold is pulled out by its own inset in `css/components.css` (`.ud-disclosure[data-slot="property-group"]`), so its labels line up with the ungrouped ones; the `-mx-2` utility lost to `.ud-disclosure`'s unlayered margin.
- The showcase: the record's cleared next step says "Next step cleared"; the workbench wraps a static row's class list inside its header cell.

The next derived ID is Δ-219.

## Round 31 - 2026-12-15 (wave 5, consolidate)

**Numbers:** round 30 ends at D-108 and Δ-218 (Δ-218, "Wave 4 after the skeptic", came after `wave-5-plan.md` was written), so the plan's D-109 to D-112 keep their numbers and slice 1's derived entries move up by one: plan Δ-218 is Δ-219 (the cost), Δ-219 Δ-220 (`render` and the shim), Δ-220 Δ-221 (the compare harness), Δ-221 Δ-222 (Checkbox, TaskCheck, Switch and Slider), Δ-222 Δ-223 (Tabs), Δ-223 Δ-224 (the board tokens). The parallel slices' entries carried placeholders that the lead numbered on the merge, in slice order from Δ-225: slice 2's Δ-S2a to Δ-S2f are Δ-225 to Δ-230, slice 3's Δ-S3a to Δ-S3d are Δ-231 to Δ-234, slice 4's Δ-S4a to Δ-S4d are Δ-235 to Δ-238. Slice 5's placeholders took their numbers when it ran, in order: Δ-S5a to Δ-S5g are Δ-239 to Δ-245. Presence, which the plan left without a number, takes D-113; the approval tool, which the lead added on 2026-12-15, takes D-114. Two came after the wave, from GlobalVision's v5 migration on 2026-12-16: the neutral confirm takes D-115, the checker's fix and Field's grouping parts Δ-246. Kaleb's change on the board's drag, from his approval on 2026-12-16, takes Δ-247. The performance check after it, the same day, takes Δ-248.

**Evidence:** wave 5 of `docs/research/2026-12-components/roadmap.md` section 5 (ECH-527, v5.0.0, a major), built on the branch `feat/v4-waves` on top of v4.3.0 (round 30), unreleased. The plan: `docs/research/2026-12-components/wave-5-plan.md`, five slices (W5-01 onward): slice 1 first, slices 2, 3 and 4 at once, slice 5 last.

**Kaleb's answers:** on the move "Look first, then Base UI (Recommended)" (D-76); on `asChild`, 2026-12-15, "Remove it; the codemod converts (Recommended)"; on presence, 2026-12-15, "Build it in v5.1.0"; on cards "No border ever, tone in content (Recommended)"; on labels "E. Show less (Recommended)"; on undo "Apply now, 8s Annuler toast (Recommended)"; on row lines "Lists none, tables light (Recommended)"; on controls "32 everywhere on a mouse (Recommended)". Each is quoted again in the entry it builds. "Planner's reading" marks a point the plan interpreted, "lead's reading" one the workflow lead interpreted, "slice's reading" one a slice decided while building.

**Status:** every entry in this round is `PROPOSED`, pending Kaleb's approval of the built pages in the browser, both themes and 375px. Nothing here is released. An entry whose slice has not run yet says "Filled by slice N".

**Approved, 2026-12-16:** Kaleb reviewed wave 5 in the approval tool (`approvals/wave-5.json`, his answers in `approvals/wave-5.answers.json`: 54 of 54 answered, 53 approved and one change) and wrote "Ok done.". Every entry in this round is now `APPROVED`, except Δ-248, which came after his approval (a focus change on the board draws two cards, not the whole board; no visible change). D-111 and Δ-231 are approved with his change: on `w5-board-drag` he wrote "Ok feels good but when selecting the around ring only appears when you move the card this shows a little delay the selection ring should appear when you long press so as soon as the click is long enough to be a move then it appears not when yo ustart moing otherwise the functions work", built in Δ-247 (a mouse or pen held still for 200ms shows the lifted ring on the card before it moves). He took option a, the recommended one, on all ten questions (69 to 78 in `wave-5-approval.md`). Eight are as built: 70 (`w5-q-d110`, "Accept it", D-110), 71 (`w5-q-aschild`, D-109, Δ-239), 72 (`w5-q-presence`, D-113), 74 (`w5-q-core`, D-109, Δ-240), 75 (`w5-q-mount`, Δ-241), 76 (`w5-q-card-code`, D-111), 77 (`w5-q-hover`, Δ-224) and 78 (`w5-q-held`, Δ-242 to Δ-244). **Two differed from what was built and are built since, on 2026-12-16:** 69 (`w5-q-totals`, "Count it at once", D-112) and 73 (`w5-q-owner-name`, "Show the first name beside it", D-111); each entry says how. D-115 and Δ-246, from GlobalVision's migration, are approved through `w5-confirm-neutral`, `w5-field-parts` and `w5-batch-code`. The five wave 4 items in this set (`w5-w4-back-icon`, `w5-w4-q117`, `w5-w4-q121`, `w5-w4-q126`, `w5-w4-q131`) approve wave 4's answers as wave 5's verify pass built them; their round 30 records (D-99, D-100, Δ-203, Δ-210, Δ-213) were already `APPROVED` and are not marked again. Releasing v5.0.0 still waits for his separate go.

### D-109 · Every component on Base UI; `render` replaces `asChild` · `APPROVED` Kaleb, 2026-12-16 · supersedes D-76's "Dialog, Sheet, Select and Tooltip stay on Radix until v5.0.0" (its Radix split), D-76's rule that a popup portals into its host and its "`core` holds neither" line (all APPROVED), D-58's `asChild` (APPROVED; `render` takes its place, Δ-239) and AGENTS.md rule 2's split · amends the "not in `core`" lines of D-77, D-78, D-80, D-91, D-93 and D-94 (all APPROVED): those items join `core` (Δ-240)

Approved by Kaleb 2026-12-16 in the approval tool (`approvals/wave-5.answers.json`; "Ok done."), as built. Question 71 (`w5-q-aschild`), option a, "Yes, removed outright": `asChild` stays removed, and the 2026-12-15 answer the records quoted with no answers file behind it is now in one. Question 74 (`w5-q-core`), option a: `core` as built. Question 75 (`w5-q-mount`), option a: `mount="one"` by default, as built (Δ-241).

**Kaleb, Q1 (D-76):** "Look first, then Base UI (Recommended)". The look shipped first (v4.0.0, on Radix), new menus and pickers on Base UI from v4.1.0, and the rest moves in v5.0.0, a major, so its breaking changes are listed with a codemod or exact steps.

**Kaleb, `asChild` (2026-12-15):** "Remove it; the codemod converts (Recommended)". v5.0.0 removes `asChild` outright (the plan's option a); the codemod (Δ-234) rewrites it to `render`.

**Rule (planner's reading, built by slice 1 for the parts below; slices 2 and 5 finish it):**

- Every registry part composes through Base UI. A part that renders one element takes `render`, an element or a function `(props, state) => element`, built on Base UI's `useRender` and `mergeProps`. There is no `asChild` and no `@radix-ui/react-slot` in v5.0.0.
- With `render` as an element, the part's props merge under the element's own: the classes join, both handlers run (the element's first), both refs land, and the part's `data-slot` stays. Without `render` each part draws its v4 element: Button and Pressable a `<button>`, Badge a `<span>`, Skeleton a `<div>`, `LinkTab` an `<a>`, NavItem a `<button type="button">`.
- Slice 1 moved Button, Badge, Pressable, Skeleton, `LinkTab` and NavItem's own element to `render` (Δ-220), Checkbox, TaskCheck, Switch and Slider to Base UI (Δ-222), and Tabs (Δ-223). Dialog, Sheet, ConfirmDialog, Select and Tooltip, and NavItem's tooltip trigger, follow in slice 2.
- **The shim, temporary.** `as-child-shim.ts` (in `core`, no Base UI import): a part that took `asChild` in v4 still accepted it until slice 5 and turned `asChild` plus its one element child into `render` plus that child's children, so the parallel slices and the showcase compiled while they moved. Slice 5 deleted it (Δ-239): no part takes `asChild` in v5.0.0, and the codemod is the way off it.
- **`core`, slice 1's part (plan 3.10):** gains `@base-ui/react@~1.9.0` and `as-child-shim.ts`; loses `@radix-ui/react-slot`, `-checkbox`, `-switch`, `-slider` and `-tabs`. Radix Dialog, Select and Tooltip stay until slice 2 moves them: `scripts/test-registry.mjs` lists them in `RADIX_LEFT`, slice 2 empties it and slice 5 asserts it empty. Outside that list, `@radix-ui/*` may be imported only by the frozen v4 copies (Δ-221) and the `host=radix` fixture (slice 2). `core` stays free of sonner until slice 5, and of `@tanstack`, `react-day-picker` and Swiper.
- **Cost (W5-02):** Δ-219's figures. Moving the last Radix parts costs a product that already ships Base UI's menus and pickers (GlobalVision once it is on v4.x with the registry menus, pickers and Toaster installed by name; it is on v3.8.0 today, with no Base UI) about 29.6 KB gzip of Base UI parts, against 39.8 KB gzip of Radix packages that leave once slice 5 removes them; `core` alone grows by 17.6 KB gzip at slice 1, while Base UI and the three Radix overlays sit side by side.
- **`core` in v5.0.0 (slice 5, Δ-240).** It installs `@base-ui/react@~1.9.0`, `lucide-react@~1.91.0` and `sonner@^2.0.8`, and no `@radix-ui` package. It gains the 17 items that stayed out in v4 only because they added Base UI or sonner (DESIGN.md "Registry components", D-76, D-77, D-87, D-90, D-91, D-94, D-96, D-97, D-100): Popover, Menu, ContextMenu, Combobox, Picker, Drawer, Toaster, BulkBar, FilterBar (with `view-state.ts`), ToggleGroup, `use-view-state`, SavedViews (with `saved-views-core.ts`), DisplayOptions, CommandMenu (with `command-core.ts`), Peek (with `peek-core.ts`), TimeField and EditableText (with `edit-core.ts`). It loses `as-child-shim.ts`. Still installed by name, each for its own weight or because it is one screen's part: DataTable (`@tanstack/react-table` and `-virtual`), DatePicker (`react-day-picker`), Gallery (Swiper), Board and EditGrid (D-111, D-112), and, as in v4, TaskCheck (the task scenario), Timeline (a product's feed), Avatar and the motion primitives (lead's reading of the brief: an item joins when its only reason to stay out was Base UI or sonner).
- **Cost, measured again on the built parts (slice 5, W5-27, Δ-241).** D-76's method, as Δ-219: a Vite 8 library build, production, minified, ESM, React and React DOM external, gzip level 9, 1 KB = 1,024 bytes, every part imported, 2026-12-16. v4.3.0 is `bcb1576`, the commit wave 5 started on.

  | Set | Minified | Gzip |
  |---|---|---|
  | `core` at v4.3.0 (56 files) | 372.4 KB | 97.3 KB |
  | `core` in v5.0.0 (78 files: the 17 items join, the shim goes) | 875.3 KB | 231.3 KB |
  | v4.3.0's `core` plus the same 17 items installed by name, as GlobalVision has them | 884.6 KB | 233.4 KB |
  | v5.0.0's `core` without the 17 items (its v4 list, on Base UI) | 500.3 KB | 131.3 KB |
  | The eight moved wrappers at v4.3.0 (Dialog, Sheet, Select, Tooltip, Tabs, Checkbox, Switch, Slider, with `cn` and `use-overlay`) | 223.4 KB | 58.3 KB |
  | The same eight in v5.0.0 | 358.0 KB | 95.9 KB |
  | The Radix packages v4.3.0's `core` named (eight, Slot included) | 146.2 KB | 39.8 KB |
  | sonner alone | 38.7 KB | 10.1 KB |

  Read (slice's reading): a product that already installs the menus, the pickers and the Toaster by name, as GlobalVision will once it is on v4.x, ships about the same `core` as before (231.3 against 233.4 KB gzip, 2.1 less): the Radix packages go and Base UI was already there. A product that installed `core` alone grows by 134 KB gzip if it imports every part; a bundle holds only what the product imports, so a product that imports none of the 17 items adds only the Base UI runtime its moved parts use (the "without the 17 items" line, 34 KB more than v4.3.0's `core`). GlobalVision today is on v3.8.0 (19 `@radix-ui` packages, no `@base-ui`): the cost from that baseline, all of Base UI added and Radix removed, is not measured.
- **The `ResponsiveCollection` default (slice 5, Δ-241) · amends D-89 (APPROVED): the default becomes "one":** `mount` defaults to `"one"`. The codemod writes `mount="both"` on every call site that does not say, so a product changes nothing until it removes it.

### D-110 · D-43 and D-45 under Base UI · `APPROVED` Kaleb, 2026-12-16

Approved by Kaleb 2026-12-16 in the approval tool (`approvals/wave-5.answers.json`; "Ok done."), as built. Question 70 (`w5-q-d110`), option a, "Accept it": nothing changes; NativeSelect stays the choice for dense grids and phones, and "Choosing a select" (D-43) is unchanged.

**Kaleb, Q1 (D-76):** "Look first, then Base UI (Recommended)". The Dialog, the Sheet, the Select and the Tooltip moved to Base UI in slice 2 (Δ-225 to Δ-229), so D-43's and D-45's measures were taken again (W5-14).

**Measured, slice 2 (2026-12-16):** `tests/e2e/restyle-trace.spec.ts`, headless Chromium 149 on the build machine, 1280x900 with a classic 15px scrollbar (the one a Windows desk shows), two Playwright workers running. One cycle is one open and one Escape; three runs each, read from the trace: every `UpdateLayoutTree` of the page's own frame (its element count and duration) and every `Layout`. v4.3.0 is the frozen Radix copy in each workbench compare block (Δ-221), on the same page in the same run. "With the gutter" adds `html { scrollbar-gutter: stable }` to the page.

| Page, part | v4.3.0, Radix | v5.0.0, as built | v5.0.0, with the gutter |
|---|---|---|---|
| Dialog workbench page, presentation light, 4,800px tall, about 870 elements, scrolled 600px | 2,033 to 2,042 restyled, largest pass 966; style 19.8 to 27.8ms, layout 2.9 to 5.3ms | 2,532 to 2,539, largest 1,218; style 28.4 to 38.6ms, layout 4.4 to 7.2ms | 89 to 94, largest 20; style 10.9 to 17.6ms, layout 2.2 to 3.6ms |
| Sheet workbench page, the same | 1,984 to 2,004, largest 948; style 23.2 to 32.7ms, layout 2.9 to 4.2ms | 2,464 to 2,471, largest 1,190; style 25.1 to 37.7ms, layout 4.8 to 5.1ms | 91 to 96, largest 20; style 12.2 to 15.8ms, layout 2.4 to 2.8ms |
| Select workbench page plus 3,800 elements (D-43's page), about 4,780 elements | 2,153 to 2,157, largest 1,033; style 37.6 to 48.7ms, layout 13.8 to 23.3ms | 10,329 to 10,368, largest 5,130; style 28.3 to 37.6ms, layout 10.1 to 12.2ms | 78 to 113, largest 19 to 22; style 11.3 to 16.5ms, layout 5.1 to 6.7ms |
| Tooltip workbench page, by the keyboard | 30 to 31, largest 12; style 3.0 to 7.5ms | 26 to 27, largest 11; style 2.6 to 4.0ms | (no lock) |
| IconButton workbench page, 36 IconButtons, a tooltip by hover | (no v4 copy there) | 1,771 to 1,893, largest 665; style 23.9 to 43.9ms, layout 0.6 to 0.7ms | (no lock) |
| `ops-queue`, the command menu (a Dialog), 1280, the document does not scroll | (no v4 copy there) | 239 to 244, largest 204; style 8.1 to 13.3ms, layout 3.2 to 8.6ms | (no change) |
| `ops-queue`, the phone navigation (a Sheet), 375 with touch | (no v4 copy there) | 168 to 178, largest 128; style 5.2 to 8.1ms, layout 2.1 to 3.5ms | (no change) |

**What the figures say (slice's reading):**
- While a modal overlay is open, Base UI writes `overflow: hidden` on `<body>` and, when the window shows a classic scrollbar, `scrollbar-gutter: stable` on `<html>`, inline, and takes both off when it closes. The page keeps its scroll and nothing moves sideways. It sets no `data-scroll-locked`, no `--removed-body-scroll-bar-size` and no `pointer-events` on `<body>` (`tests/e2e/showcase.spec.ts`): a modal Select or Dialog stops a press reaching the page with a backdrop of its own.
- Writing `scrollbar-gutter` on `<html>` restyles the whole document, once as the overlay opens and once as it closes (measured alone: 5,109 elements on the Select's page; `overflow` on `<body>` alone restyles one). So on a page that scrolls, on a desk with a classic scrollbar, the Dialog, the Sheet and the Select restyle more than v4.3.0's Radix parts did: a quarter more on the long pages, about five times more on D-43's page, where Radix's `pointer-events: none` passed over the 3,800 plain elements and Base UI's change to `<html>` does not.
- On the long presentation pages this stays within D-85's figures for the Base UI menus (3,622 to 3,631 elements, 29 to 49ms of style); on D-43's larger page it restyles more elements than D-85's page holds.
- On a phone or a Mac (overlay scrollbars) and on an operations screen whose document does not scroll (its panes do, as `ops-queue`), the lock writes `overflow` alone and costs what the overlay itself changes: 168 to 244 elements.
- With `scrollbar-gutter: stable` already on `<html>`, the lock changes nothing that restyles the page, and every overlay restyles under 115 elements a cycle, far under v4.3.0.
- The Tooltip locks nothing and costs what v4.3.0 did. On the IconButton page, Base UI's `data-popup-open` on the trigger meets `css/components.css`'s `ud-list-row` rules that read it inside `:has()`, and Chromium restyles about 660 elements each time it is written; Radix wrote `data-state`, which no `:has()` rule reads. The same happens for every Base UI popup trigger since v4.1.0 (Menu, Picker). Left as an open issue for slice 5.

**The ceiling `restyle-trace.spec.ts` holds:** element counts only (durations depend on the machine and are logged): each part as built no more than its figure above plus a tenth, so a regression fails; and with the gutter, the Dialog, the Sheet and the Select no more than v4.3.0's Radix part on the same page. The plan asked that v5.0.0 as built stay under v4.3.0's figure; on a page that scrolls with a classic scrollbar it cannot, without option (b).

**Slice 5 (W5-28, Δ-245):**
- The figures held on the merged tree (2026-12-16, four workers): Dialog 2,566 to 2,570, Sheet 2,502 to 2,504, Select 10,367 to 10,406, with the gutter 77 to 115; v4.3.0 2,051 to 2,186; the command menu 237 to 247, the phone navigation 170 to 174; the Tooltip 25 to 26 against v4.3.0's 30 to 31.
- The open issue above: `ud-list-row` and `ud-board-card` now read an open menu from `aria-expanded`, which every menu, picker, popover and select trigger sets, never `data-popup-open` inside `:has()`. Writing `data-popup-open` on a tooltip trigger and taking it off restyled about 1,400 elements of the IconButton page; it now restyles 26 to 74. A tooltip's own open and close still restyle about 665 elements each there, in the same style passes: another cause, which a bisection of the page's `:has()` rules ties to their non-subject and state forms (`.ud-filter-chip:has(:disabled) > *` alone reproduces it, and others do too); a plain focus and blur on that page costs the same. So the IconButton cycle stays at 1,794 to 1,906 elements. Open issue for v5.1.0, written in Δ-245.
- The Firefox and WebKit legs (`restyle-trace-firefox.spec.ts`, `restyle-trace-webkit.spec.ts`): neither engine gives Playwright a style trace, so they check what D-45 and D-85 are about on the same pages, for v4.3.0 and v5.0.0 side by side: the page keeps its scroll while open and after, nothing behind moves sideways or changes width, and the lock leaves nothing on `<html>` and `<body>`. They log the time from the press to the second frame after the overlay shows (Firefox: Dialog 327 to 370ms on v5.0.0 against 614 to 767 on v4.3.0; WebKit: Dialog 601 to 1,248 against 673 to 954), which depends on the machine, so nothing asserts it.

**Question for Kaleb, on a page that scrolls with a classic scrollbar:**
- **(a) Accept it.** No change. Opening and closing a Dialog, a Sheet or a Select there restyles the whole page twice, 25 to 40ms of style on this machine (more on a slower one); NativeSelect stays the choice for dense grids and phones ("Choosing a select", D-43, unchanged).
- **(b) `scrollbar-gutter: stable` on `<html>` in operations only** (amends D-85's "no page-wide scrollbar-gutter rule", APPROVED). The lock then restyles under 115 elements a cycle (measured above). The cost: an operations screen keeps the scrollbar's room even when its document does not scroll, a 15px empty band on the right of a Windows desk; overlay scrollbars (phones, Macs) are unaffected. Presentation pages keep (a).
- Lead's reading until he answers: (a), with nothing changed in "Choosing a select". Neither is built.
- **Kaleb's answer (2026-12-16, question 70, `w5-q-d110`):** (a), "Accept it". Nothing is built for it.

**R69 (Boutique), checked:** a mouse click and a touch tap outside an open Select close it and never reach the button under them (`tests/e2e/select-outside-press.spec.ts`, Chromium with a mouse and with touch emulation at 375): Base UI's Select is modal by default, as Radix's was.

### D-111 · The Board · `APPROVED` Kaleb, 2026-12-16, with his change (Δ-247)

Approved by Kaleb 2026-12-16 in the approval tool (`approvals/wave-5.answers.json`; "Ok done."), with one change. On `w5-board-drag` (the mouse drag, W5-16, D-111, Δ-231) he wrote: "Ok feels good but when selecting the around ring only appears when you move the card this shows a little delay the selection ring should appear when you long press so as soon as the click is long enough to be a move then it appears not when yo ustart moing otherwise the functions work". Built in Δ-247: a mouse or pen press held still for 200ms shows the lifted ring on the card where it sits, before any move; a touch already showed it at its long press. The other board items (`w5-board-page`, `w5-board-keys`, `w5-board-columns`, `w5-board-phone`, `w5-board-workbench`, `w5-board-static`) are approved as built. Question 76 (`w5-q-card-code`), option a: no code on a card, as built. Question 77 (`w5-q-hover`), option a: the hover tone as built (Δ-224). Question 73 (`w5-q-owner-name`), option a, "Show the first name beside it" (recommended): a card's owner shows the first name beside the initial, as the queue row's owner does, following D-64 and D-104. It differed from what was built (the initial alone) and is built since, on 2026-12-16: the owner's ghost `Picker` shows the `Avatar` `sm` with the first name beside it, as the queue row's owner (`?page=ops-board` uses the queue's own `Person`). The meta line stays one line; on a narrow card the name gives way first, cut with an ellipsis, and the due date stays whole (checked at 1280, 375 and 320, in both profiles and themes). The static twin shows the name it hid before: `data-slot="board-card-owner-name"` after the `aria-hidden` initial, cut the same way. The owner stays a card control, kept out of the drag (`CONTROLS`), and A still opens it.

**Kaleb, cards:** "No border ever, tone in content (Recommended)". A's card rule holds on the board, so no exception is needed: a card is told from its column by its tone alone.

**Kaleb, labels:** "E. Show less (Recommended)". A card shows what a list row shows; the code goes to the peek (plan section 10, planner's reading).

**Slice 1's part (W5-03, Δ-224):** the tokens, published before the Board. `--board-column` (the stone column), `--board-card` (white in light, one step above the column in dark), `--board-card-hover`, and `--board-column-width` (18rem, the board's page reads it until the Board does).

**Slice 3's part (W5-15 to W5-18, Δ-231 to Δ-233):**

- **What it is.** `Board`, `BoardColumn` and `BoardCard` in `board.tsx`, with `board-core.ts` (no React), not in `core` (it is one screen's part, as `data-table` is). Work that moves through stages, such as jobs through production, as columns of cards; the order in a column is the priority. Spec 24.
- **The look (Kaleb, cards: "No border ever, tone in content (Recommended)").** A column is a `--board-column` well 280 to 320 wide (`--board-column-width`, 18rem, clamped), a card a `--board-card` on it, both with `--radius-lg` corners (10px in operations, 16 in presentation; slice's reading of the plan's "10px") and no border. A card is 12 inside (8 compact, from `--row-height`), 8 apart; its title the body size at 500, two lines at most; then one meta line, the due date (`DueDate`) and the owner (`Avatar` `sm` in a ghost `Picker`, the first name beside it since question 73). No code, client or quantity on a card: they are in the peek (Kaleb, labels: "E. Show less (Recommended)"). The header, sticky and 36px: the status icon, the name, the count, the page's ghost "+" and "•••" on one line; a sum takes a second line under the name, so a full column's name and "Plein" never give way to it (slice's reading: on one line, "En production 7 / 6 Plein 454 pièces" does not fit an 18rem column).
- **Limits are advisory** (planner's reading). "4 / 6"; at the limit the figures take the ink; over it the warning icon and "Plein" ("Full") in the warning tone, and the heading's hidden count says "plein". A drop over the limit is still taken.
- **Three ways to move a card, each enough alone** (planner's reading of WCAG 2.1.1 and 2.5.7): the pointer (a mouse or pen after 4px, a touch after a 500ms long press within 8px; a mouse or pen held still for 200ms shows the lifted ring on the card before it moves, Δ-247; pointer events only), the keys (Space, the arrows, Space; S for a column), and the card's "•••" menu ("Déplacer vers…", "En haut de la colonne", "En bas de la colonne"), which always shows under 768px and on touch, the phone's way. The Board only draws: `onMove({ value, from, to, index, via })` gives the move and the page applies it at once with its 8s "Annuler" (Kaleb, undo: "Apply now, 8s Annuler toast (Recommended)"). Focus and the highlight follow the moved card.
- **The keys and the words** are Δ-231's; the static twin `ud-board` is Δ-232; the job board, `?page=ops-board`, is Δ-233.
- **Under 768px** the board snaps by column, each `calc(100% - 3rem)` wide so the next column's edge shows; targets are 44; the page never scrolls sideways.

### D-112 · The edit grid · `APPROVED` Kaleb, 2026-12-16

Approved by Kaleb 2026-12-16 in the approval tool (`approvals/wave-5.answers.json`; "Ok done."), as built, with one answer built since. Question 69 (`w5-q-totals`), option a, "Count it at once" (recommended): while a changed figure saves, the line's Total and the footer change with it and go back if the save is refused, as a spreadsheet does. It differed from what was built ("Wait for the save": they changed only once the save returned) and is built since, on 2026-12-16: while a figure saves, its line's computed cells (the Total) and every sum (the footer, a group's heading, and under 768px the totals and the line's own meta) count the saving figure at once. `rowAsCounted` in `grid-core.ts` lays the saving values over the row before a computed column reads it, so the rule stays in the pure logic. A refused save drops the saving figure, so they go back with it, and the refusal's toast is all that is said. Only the cell that saves shows its `Spinner` and `aria-busy`; the Total does not.

**Kaleb, undo:** "Apply now, 8s Annuler toast (Recommended)".

**Kaleb, row lines:** "Lists none, tables light (Recommended)". A grid is a table, so its rows keep the light divider.

**Kaleb, controls:** "32 everywhere on a mouse (Recommended)". The cells' controls (the header menus, the checkbox, the lock, "•••") are 32 on a mouse, 44 on touch and under 768px; the rows follow the density, 44 or 36.

**Slice 4's part (W5-20 to W5-24):**
- `EditGrid` (`edit-grid`, not in `core`: it adds `@tanstack/react-table` ~9.3.1 and fires toasts) is lines a person enters and corrects from the keyboard, spec 26, for cost tables. It stays separate from `DataTable` (D-89), which people read and act on and which keeps the browser's own keyboard (wave 3 approval item 50), and draws with `Table`'s cells, so its header, fills and light row line are Table's (D-70).
- A `<table role="grid">`, one Tab stop with a roving `tabindex`, the keys of plan 3.6, the first column's cells as row headers and a `<tfoot>` of sums; the header and the first column stick.
- Choice cells are `NativeSelect` (D-43: a short list in a dense row is the native one). Toggle cells are a `Checkbox`, not the plan's Switch: a Switch's 44px track does not fit a 104px column with its padding, and a box reads as "billable or not" in a row of figures (slice's reading). The phone drawer keeps the Switch, where there is room.
- The edit model is the record's (D-97): each change applies at once, `toast.undo` offers "Annuler" for 8s, Ctrl or Cmd+Z walks back; a delete confirms first (`ConfirmDialog`). It reuses `edit-core.ts` (the language, the refusal's words) and does not fork it; `edit-core.ts` installs beside the grid.
- A line whose `locked(row)` returns a reason is read only, with the lock and its reason in the row header (a 24px ghost button, 44 on touch, and a Tooltip), as a read-only Property is.
- The header menu sorts, groups and hides; the widths drag or move by Alt+arrows and are kept in `localStorage` (`ud-grid-widths:<id>`). The grid announces a width in its live region; the drag handle is `aria-hidden`, since a focusable separator would add a Tab stop to a one-stop grid (slice's reading).
- No static twin: a static page edits through a form of `ud-table` rows with `ud-input` cells that posts to the server (MIRROR).
- Details: Δ-235 (`grid-core`), Δ-236 (under 768), Δ-237 (`?page=ops-costs`), Δ-238 (redo).

### D-113 · Presence, in v5.1.0 · `APPROVED` Kaleb, 2026-12-16 · amends D-64 (from v5.1.0)

Approved by Kaleb 2026-12-16 in the approval tool (`approvals/wave-5.answers.json`; "Ok done."). Question 72 (`w5-q-presence`), option a, "Build it in v5.1.0": it confirms the 2026-12-15 answer below, which no answers file held until now. Nothing is built in v5.0.0.

**Kaleb, presence (2026-12-15):** "Build it in v5.1.0".

Presence (roadmap spec 25) is a dot or a stack of who is viewing a record. Under D-64 an avatar never stands alone, since the person's name is always written beside it; a presence stack shows avatars without their names, so it amends D-64 for that one use (lead's reading). Nothing is built in v5.0.0: no part, token or test. The amendment's terms (how the stack is named for a screen reader, how many show, what the overflow says) are written with the v5.1.0 plan and shown to Kaleb then.

### D-114 · The approval tool, for every release people can see · `APPROVED` Kaleb, 2026-12-16

Approved by Kaleb 2026-12-16 in the approval tool itself (`approvals/wave-5.answers.json`, `w5-approvals-link`; "Ok done."), as built.

**Kaleb (2026-12-15):** "Build a simple tool for this type of stuff thisbshould be the default for the design system updates it should be live on the showcase an visually show whatever needa approuval using frames" and "always use recommencer for easy clicking usually thats the one we picl so savez time andale it mobile friendly for on the go".

- **The rule:** every design system release that changes what people see ships `approvals/<release-id>.json`, written by whoever builds the release, and Kaleb approves it in the showcase at `?approve=<id>`: one item at a time, in live frames of the showcase (light, dark and phone), with Approve, Needs a change and Later, the recommended option of a question chosen first so one tap takes it, and usable on a phone. The approved design is `docs/superpowers/specs/2026-12-15-approval-tool-design.md`; how to write the file and open the tool is `approvals/README.md`, and AGENTS.md points at it.
- The tool records only what he clicked and typed (`approvals/<id>.answers.json`); the lead applies each answer to this file with his words, as before. It never writes here.
- The showcase's toolbar links to it ("Approvals", `?approve`), so it is reached without typing the address (lead's addition, 2026-12-15).
- **Ban 27:** the tool page is showcase tooling, not a product screen, so DESIGN.md ban 27 (an operations screen sits in AppShell) does not apply to it (lead's reading).

### D-115 · A neutral confirm for a step that deletes nothing · `APPROVED` Kaleb, 2026-12-16 · amends D-81 (APPROVED): its confirm tiers and its "never the accent"

Approved by Kaleb 2026-12-16 in the approval tool (`approvals/wave-5.answers.json`, `w5-confirm-neutral` and `w5-batch-code`; "Ok done."), as built.

**Kaleb (2026-12-16),** answering GlobalVision's first gap on the v5 build (`_coord/globalvision-migration.md`, "For the design system": `ConfirmDialog` had only the destructive and trash tones, and SHOP OS has 32 confirms of steps that are neither, such as "Mark printed", "Place order", "Merge" and "Resolve"): "Neutral confirm, only when it can't be undone (Recommended)". The option he picked read: "Add a neutral (non-red) confirm. Rule: a step that can be undone saves at once with the 8s Annuler toast (Mark printed, Resolve); a step that can't be taken back or sends something outside the app gets the neutral confirm (Place order, Merge); deleting stays red."

- **The rule** (DESIGN.md "Confirm, last"): a step that can be undone applies at once with `toast.undo` and no confirm; a step that cannot be taken back, or that sends something outside the app, and deletes nothing gets `ConfirmDialog tone="neutral"`; a delete stays red (`destructive`, still the default), and a thing that goes to a trash keeps `tone="trash"`.
- **The look:** the neutral confirm is the accent Button (`variant="default"`), the dialog's one accent; the dialog carries `data-tone="neutral"`. Cancel stays outline and takes the focus, so Enter on open sends nothing. `role="alertdialog"`, no close on a press outside, the keys, the hold while `onConfirm` runs (D-40) and the inline error are every tone's. D-81's "never the accent" now holds for the destructive and trash tones.
- **Reading (the brief of 2026-12-16):** "neutral (non-red)" is drawn on the accent, as GlobalVision's v3.8 ConfirmDialog drew these steps (`variant="default"`).
- **Money steps, Kaleb 2026-12-16:** asked whether an invoice, a payment or a refund should stay red, he answered: "Maybe another color for important but not deleting. Or how do others do it its usually like a bolder accent color button". That is what the neutral tone draws: the accent button, the way GitHub, Stripe and Linear confirm an important step and keep red for deleting. So D-81's invoice, payment, refund and anything sent outside the app take the neutral confirm (the accent button); only a delete (with no trash, or any NocoDB delete) stays red.
- **Static twin:** `udStatic.markup.confirm({ tone: "neutral" })` and Python's `udstatic.confirm(tone='neutral')` write `ud-btn ud-btn-primary` as the confirm; a tone they do not know stays destructive, as before. `py/tests/cases.json` holds the two byte for byte.
- **Tests:** `tests/components/toast-and-confirm.test.tsx` (the accent confirm, Cancel focused, Enter sends nothing, the hold), `tests/components/static-parts.test.tsx`, `py/tests/test_udstatic.py`, `scripts/test-registry.mjs` (the variant for each tone), and `tests/e2e/workbench-coverage.spec.ts` (the fill is `--primary` in operations light and presentation dark; axe on the open dialog). The workbench page gains "Open, neutral" and a live "Commander".
- **For GlobalVision:** its local `components/ui/confirm-step.tsx` (`DS-GAP`) can go; each of the 32 confirms is sorted by the rule: the undo toast, the neutral confirm, or red.

**Δ-219 · The cost of the move (W5-02).** `APPROVED` Kaleb, 2026-12-16 (slice 1's measure) No package was installed: Base UI 1.9.0 is the latest release and already a dependency. D-76's method: a Vite 8 library build (Rolldown), production, minified, ESM, React and React DOM external, gzip level 9, 1 KB = 1,024 bytes, measured 2026-12-15 on the installed packages; each set is a bundle of its own, every part imported.

| Set | Minified | Gzip |
|---|---|---|
| The v4.3.0 wrappers (Dialog, Sheet, Select, Tooltip, Tabs, Checkbox, Switch, Slider, with `cn` and `use-overlay`) and Radix Slot | 220.8 KB | 58.3 KB |
| Those Radix packages alone (eight, Slot included) | 144.0 KB | 39.8 KB |
| Their Base UI equivalents plus `useRender` and `mergeProps` | 291.2 KB | 82.0 KB |
| The same with `cn` | 331.9 KB | 91.8 KB |
| Base UI as v4.3.0 already ships it (Autocomplete, Combobox, ContextMenu, Drawer, Menu, Popover, Toggle, ToggleGroup) | 407.1 KB | 111.1 KB |
| That plus the equivalents above | 516.9 KB | 140.7 KB (+29.6) |
| Slice 1's eleven files at v4.3.0 (Tabs, Checkbox, Switch, Slider, TaskCheck, Button, Badge, Pressable, Skeleton, LinkTabs, NavItem) | 183.8 KB | 49.7 KB |
| The same eleven after slice 1 | 234.6 KB | 66.0 KB (+16.3) |
| `core` at v4.3.0 (v4.3.0 figures superseded by D-109's: 372.4 KB, 97.3 KB) | 372.8 KB | 97.4 KB |
| `core` after slice 1 | 424.2 KB | 115.0 KB (+17.6) |
| The Radix packages slice 2 removes (Dialog, Select, Tooltip) | 115.7 KB | 33.2 KB |
| `cn` alone, in every set that names it | 40.7 KB | 10.3 KB |

Read (slice's reading): alone, Base UI's parts weigh about twice Radix's; in a product that already ships Base UI's menus and pickers (GlobalVision only once it is on v4.x; the cost from its v3.8.0 baseline is not measured) they share its runtime, so the move adds about 29.6 KB gzip and takes away 39.8 KB gzip once no Radix package is left. `core` is heavier between slices 1 and 5 because both libraries sit in it; slice 5 measures the built wrappers and `core` again.

**Δ-220 · `render` and the shim (W5-04).** `APPROVED` Kaleb, 2026-12-16 (slice 1's own) · within D-109.
- Button, Badge, Pressable, Skeleton, `LinkTab` and NavItem build their element with `useRender({ render, ref, defaultTagName, props: mergeProps(own, props) })`. NavItem keeps its `TooltipTrigger asChild` for slice 2.
- Button: `pending` now holds with `render` too (v4 ignored it under `asChild`): the element takes `aria-busy`, `aria-disabled` and the spinner, and a press does nothing while it is pending (slice's reading). A Button with `render` passes no `disabled` attribute, as v4's `asChild` did not: the element given decides.
- Button and Pressable write no `type` of their own, as in v4: Base UI's `type="button"` default is held off by passing the caller's `type` through, so a Button in a form still submits unless it says otherwise (slice's reading; the plan wrote `<button type="button">`).
- `asChildToRender` in `as-child-shim.ts`: with `asChild` and one valid element child it returns `render` as that child without its children (its key kept) and the child's children as the part's own; anything else passes through with `asChild` dropped. The parts call it first, so `asChild` and `render` give the same element (`tests/components/render.test.tsx`).
- `scripts/test-registry.mjs` reads the object form of the parts' own props (`"data-slot": "badge"`), as well as the JSX form.

**Δ-221 · The v4 compare harness (W5-05).** `APPROVED` Kaleb, 2026-12-16 (slice 1's own)
- `showcase/src/workbench/v4/` holds the nine v4.3.0 Radix wrappers (Dialog, Sheet, Select, Tooltip, Tabs, Checkbox, TaskCheck, Switch, Slider), taken with `git show HEAD:registry/new-york/ui/<name>.tsx` at slice 1's start, each with a header that says so. They are never edited and go after Kaleb's approval in v5.1.0, with the Radix devDependencies.
- `V4Compare` in `showcase/src/workbench/example-kit.tsx` draws the v4 part and the v5 part side by side, labelled, in each quadrant; the workbench pages of the moved parts carry one.

**Δ-222 · Checkbox, TaskCheck, Switch and Slider on Base UI (W5-06, W5-07).** `APPROVED` Kaleb, 2026-12-16 (slice 1's own) · within D-109.
- Checkbox, TaskCheck and Switch render Base UI's Root as a native `<button type="button">` (`nativeButton`), so `:disabled`, `<label htmlFor>` and Space work as in v4 and the DOM keeps its shape; Base UI's hidden `<input>` sits beside it for a form post (`name`, `value`, `required`).
- Checkbox: `checked="indeterminate"` maps to Base UI's `indeterminate`; `onCheckedChange` receives a boolean (and Base UI's details second). An uncontrolled box that starts at `defaultChecked="indeterminate"` leaves it on its first press, as Radix's did (Base UI's `indeterminate` is controlled only, so the part holds that one flag itself). State attributes: `data-checked`, `data-unchecked`, `data-indeterminate`, `data-disabled` in place of `data-state`; every selector on the old attribute in `registry/` and `css/` moved. The values that are ours stay: TableRow's `selected`, `ud-copy`'s `copied`, NavGroup, the DatePicker's live line, the Matrix.
- Switch: the same attributes; Space and Enter toggle it.
- Slider: values stay arrays; `onValueCommit` is now `onValueCommitted`; `largeStep` defaults to ten steps, as Radix's Page keys moved; the thumb stays inside the track's ends (`thumbAlignment="edge"`). The fill runs from min (or the first thumb of a range) to the value itself, as Radix's Range did: Base UI's own fill under an edge-aligned thumb runs between the thumbs' centres, which showed a stub of fill at min and a gap at max, so the part sets the fill's start and width from the values (seen on the v4 compare block and the slider matrix baseline, which stays unchanged). The thumb holds a native range input that takes the focus and the name, so the thumb's ring shows when that input has a keyboard focus (`has-[:focus-visible]`). A new part, `slider-control`, wraps the track. Base UI hides an edge-aligned thumb until it has measured it, so in jsdom a test finds the input by its label, not by role (slice's reading).
- The MIRROR reasons for TaskCheck, Switch and Slider say "Base UI behaviour".
- The tests read the new DOM: a Base UI box's hidden form input is `aria-hidden`, so the workbench counts and the 375 target check skip it; the slider's control is its range input and its target and press are the thumb (`tests/e2e/workbench-controls.spec.ts`, `press.spec.ts`, `workbench-boundaries.spec.ts`); a ticked row is read by `aria-checked="true"` and a selected tab by `data-active` (`list-row`, `peek`, `ops-actions`, `forced-colours.ts`). `tests/motion-adoption.test.mjs` takes `has-[:focus-visible]:` as a focus ring and lists the Tabs root, a `<div>` that is never pressed, in its press exemptions.

**Δ-223 · Tabs on Base UI (W5-07).** `APPROVED` Kaleb, 2026-12-16 (slice 1's own) · within D-109.
- Automatic activation stays the default: `TabsList` sets Base UI's `activateOnFocus`; `activationMode="manual"` turns it off. `loop` maps to `loopFocus`. `TabsContent` takes Base UI's `keepMounted` in place of Radix's `forceMount` (a Breaking line; the codemod renames it).
- The selected tab carries `data-active` and `aria-selected="true"`; both looks (the track and `variant="underline"`, ud-link-tabs' classes) and `keepInView` read those.
- A disabled tab stays focusable, as Base UI and the ARIA practices for a tab list do: the arrows stop on it and it never activates. It carries `aria-disabled="true"` and `data-disabled`, not the `disabled` attribute; v4 on Radix skipped it (slice's reading; a Breaking line). `ud-link-tabs` draws a disabled current tab by `aria-disabled` too.

**Δ-224 · The board tokens (W5-03).** `APPROVED` Kaleb, 2026-12-16 (Question 77, `w5-q-hover`, option a: the hover tone as built.) (slice 1's own) · within D-111.

| Token | Presentation light | Presentation dark | Operations light | Operations dark |
|---|---|---|---|---|
| `--board-column` | `--muted` `#f4f1ea` | `--muted` `#2b2722` | `--muted` `#f4f1ea` | `--muted` `#211e1a` (Δ-287; `#1e1b18` until v5.2.0) |
| `--board-card` | `--card` `#ffffff` | `#322d26` | `--card` `#ffffff` | `#27231f` |
| `--board-card-hover` | `#faf8f5` | `#38322a` | `#faf8f5` | `#2b2722` |
| `--board-column-width` | 18rem | 18rem | 18rem | 18rem |

- Light: the column is the muted fill and the card white on it (1.13:1); the hover is halfway between the two (#faf8f5, 1.06:1 from each). Dark: the card is one step above its column on the ladder (operations' #27231f, its pressed tone until Δ-287 lifted the ladder, now 1.06:1 on the column, down from 1.10; presentation's hover tone #322d26), its hover one more (operations' rim tone #2b2722; presentation's #38322a, operations' secondary-pressed, since presentation's next step, #3e382f, is its pressed tone and a card will need one) (slice's reading).
- `--board-column-width` is a screen hook (`SCREEN_HOOKS`, "the board, wave 5 slice 3"): the board's stub page reads it, clamped to 280 to 320, until the Board does.
- `tests/contrast.test.mjs`, every profile and theme: ink and quiet text on the card and on its hover at 4.5:1; the focus ring on the card and on the column, and the selected outline on the column, at 3:1; the warning text ("Plein") on the column at 4.5:1; each step at least 1.03:1 from the one under it. `tests/token-contract.test.mjs` holds the table above.

**Δ-225 · Dialog and Sheet on Base UI (W5-08).** `APPROVED` Kaleb, 2026-12-16 (slice 2's own) · within D-109.
- Both are Base UI's Dialog (the Sheet too, not its Drawer: no swipe). Kept: the part names, `DialogOverlay` (Base UI's Backdrop), `DialogHeader`, `DialogFooter`, the classes, the sizes (D-81: sm 320, md 480, lg 640), `closeLabel`, `closeDisabled`, `hideClose`, the toast slot and `OverlayHostContext`.
- The roots wrap Base UI's: `onOpenChange(open, details)`, and an Escape a layer inside the dialog already handled (`event.defaultPrevented`) is cancelled (`escapeHandledInside` in `use-overlay`), because Base UI's Escape listener reads no `defaultPrevented`. `aria-modal="true"` is set on a modal popup (Base UI sets none).
- `DialogContent` and `SheetContent` take Base UI's `initialFocus`, `finalFocus`, `keepMounted` and the `container` for their portal; Radix's `onEscapeKeyDown`, `onPointerDownOutside`, `onInteractOutside`, `onOpenAutoFocus`, `onCloseAutoFocus` and `forceMount` are gone (Breaking 3). The command menu moved: its Escape steps out of a sub-list through `details.cancel()`, its focus goes in through `initialFocus` and back through `finalFocus`, which does nothing while the menu is still open (Base UI calls it again when a dependency changes).
- Triggers and closes take `render` (and `asChild` through the shim), with `nativeButton` read from what they render (`rendersNativeButton`), so an `<a>` trigger logs no warning. Titles and descriptions too.
- Motion: a transition on `data-starting-style` and `data-ending-style`, entering on `--motion-duration-standard` with the enter easing, leaving on `--motion-duration-fast` with the exit easing; the dialog fades and scales from 0.98 (`scale`, under `motion-safe`), the sheet slides from its edge (`translate: var(--sheet-enter-from)`, under `motion-safe`) and only fades under reduced motion. Nothing transforms an open dialog. The old keyframes stay in `css/registry.css` for the v4 copies until v5.1.0.
- The workbench pages of Dialog and Sheet carry a compare block (slice's reading: the open state in a frame, then a live trigger, on each side).
- Base UI moves the focus into a dialog a frame after it opens; Radix moved it in the same task. It marks the page behind with `data-base-ui-inert` at once, and sets neither `inert` nor `aria-hidden` there (`aria-modal` on the popup says it). The gallery's arrow keys (`gallery-core.ts`, and so `dist/ud-gallery.js`) treat that mark as a modal's set-aside page, as they treat `inert` and `aria-hidden`, so an arrow pressed the moment a Sheet opens never moves the gallery behind it (slice's reading).

**Δ-226 · ConfirmDialog on AlertDialog (W5-09).** `APPROVED` Kaleb, 2026-12-16 (slice 2's own) · within D-109.
- Base UI's `AlertDialog.Root` around the registry `DialogContent`: `role="alertdialog"`, modal, no close on a press outside. Its API is unchanged; `initialFocus` puts the focus on Cancel; its `finalFocus` prop is passed through; Escape and the close are held while `onConfirm` runs (`details.cancel()`); `onOpenChange` gets `details` second.
- Its compare block is left for slice 5 (the brief's cut line).

**Δ-227 · `use-overlay` under Base UI hosts (W5-10).** `APPROVED` Kaleb, 2026-12-16 (slice 2's own) · within D-109 · amends D-76's host rule (APPROVED).
- A registry Dialog or Sheet is a Base UI host now: it registers its element and toast slot for the Toaster, as before, but gives its children a context with no element, so a popup inside it (Menu, ContextMenu, Popover, Combobox, Picker, Select, Tooltip, DatePicker) portals to `<body>`. Base UI's floating tree keeps it a child of the dialog for the focus, a press outside and Escape, and nothing hides it from assistive technology. Portalled into the dialog, the focus went back to the dialog, not to the trigger (the spike).
- The foreign-dialog fallback stays: inside a dialog that is not Base UI's (a consumer's stock shadcn file on Radix), a popup portals into the nearest `[role=dialog]` or `[role=alertdialog]`, skipping dialogs inside a Base UI portal. `?fixture=overlay-nesting&host=radix` (`@radix-ui/react-dialog` used directly) keeps it tested.
- The capture-phase Escape guard, the region attributes (scenario, density) and the toast slot are unchanged. The Tooltip now holds the guard too (Radix's tooltip was a layer of its own, Base UI's is not): one Escape closes it, not the dialog under it, a consumer's Radix one included.
- Tab in an open ContextMenu closes it and the focus goes back to the element it opened from, as Escape does (slice's reading). Portalled to `<body>` beside a Base UI host, Base UI's own Tab sent the focus past the dialog to `<body>`, since a context menu opens at a point, not from a control. `ContextMenu` becomes a wrapper over Base UI's root that keeps its close (`actionsRef`, the caller's when given).
- The toast slot (`OverlayToastSlot`) sits at `--z-toast` inside its host, as `ud-toast-slot` does (lead's reading, on the merge of slices 2 to 4, from slice 4's open issue 1): a fixed element is a stacking context of its own in Chromium, so at z-index auto the slot painted in document order and a `DrawerFooter` after it covered a phone drawer's toast. The edit grid's drawer keeps its Close in its header. `tests/e2e/overlay-nesting.ts` (`footer=1` on the drawer host, 375) and `tests/components/use-overlay.test.tsx` hold it.
- A dialog of the consumer's own on Radix that opens a registry Dialog (the command menu) over itself keeps its focus trap and its outside press, which read the registry dialog, portalled to `<body>`, as outside: the nesting checks leave that pair out, and the consumers move their dialogs (CHANGELOG, For GlobalVision).

**Δ-228 · Select on Base UI (W5-11).** `APPROVED` Kaleb, 2026-12-16 (slice 2's own) · within D-109.
- Base UI's Select, its trigger's classes unchanged. `position` keeps its two values and the registry's default, "popper" (slice's reading: v4's wrapper defaulted to "popper", not Radix's "item-aligned"); "popper" is `alignItemWithTrigger={false}` with `sideOffset` 4 and the trigger's width as the least width, "item-aligned" lays the chosen item over the trigger. `side`, `sideOffset`, `align` and `alignOffset` go to the positioner, `positionMethod` defaults to `fixed`.
- The trigger's label: the root's `items` are built from the `SelectItem` elements among its children (through fragments, arrays, `SelectContent` and `SelectGroup`; other components are not entered), so the trigger shows "Brodé" for "embroidered" at the first render and in `renderToString`; a new `items` prop covers the rest.
- `onValueChange` stays typed on the value (not `value | null`) so v4 callers compile; Base UI's details come second.
- The trigger presses as every control does (D-76): Base UI opens the list on the press itself and Chromium then drops the trigger's `:active` while the button is still down, so the trigger marks its own press with `data-held` from the pointer's down to its release and draws it as `:active` (slice's reading). Base UI's own `data-pressed` stays on the trigger for as long as the list is open, so it is not used.
- Base UI mounts the list once the trigger has the focus and keeps it, hidden, after it closes; Radix unmounted it. A test that waited for the list to leave the DOM waits for it to be hidden.
- The scroll buttons are Base UI's `ScrollUpArrow` and `ScrollDownArrow` under their v4 names, `--touch-target-min` tall, shown only when the list scrolls. `SelectLabel` is the group label. A selected item reads `data-selected`, a highlighted one `data-highlighted`.
- The workbench page's compare block shows the open list in a frame and a value, the placeholder, invalid and disabled live; NativeSelect is untouched.

**Δ-229 · Tooltip on Base UI (W5-12).** `APPROVED` Kaleb, 2026-12-16 (slice 2's own) · within D-109.
- Base UI's Tooltip. The provider's and a trigger's `delay` defaults to `--motion-delay-tooltip`, read once (D-82); v4's `delayDuration` maps to `delay`, `skipDelayDuration` to `timeout` (300ms, Radix's), `disableHoverableContent` to `disableHoverablePopup`, so v4 callers keep working: the wrapper maps them; rename them by hand when convenient (the codemod does not). A Tooltip with no provider above brings its own.
- Base UI's popup has no role and its trigger no description: the wrapper keeps v4's contract, `role="tooltip"` on the popup and `aria-describedby` on the trigger while it is open (an IconButton and a NavItem, whose name is the tooltip's text, pass `aria-describedby={undefined}`). The shortcut's keycaps and `aria-keyshortcuts` are unchanged.
- Hover opens it on a mouse only, after the delay at rest; focus opens it at once when it is a keyboard's (`:focus-visible`); a tap never does. IconButton and NavItem call `preventBaseUIHandler()` on a focus that is not a keyboard's, so a click on them shows no tooltip, as in v4.
- The five call sites move from `asChild` to `render`: IconButton, NavItem (its tooltip trigger), Peek's header buttons and its open-page link, PropertyList's locked value, RelativeTime.

**Δ-230 · Nesting, Escape, R69 and the traces (W5-13, W5-14).** `APPROVED` Kaleb, 2026-12-16 (slice 2's own) · within D-110.
- `tests/e2e/overlay-nesting.ts` runs its seven checks for the hosts `dialog`, `sheet`, `drawer` and `radix`, at 1280 and 375: a popup in a Base UI host is not inside it and nothing hides it, one in the Radix host sits inside it; Tab stays in the host and its popup; one Escape closes the topmost layer only, and the focus goes back to the button that opened the host. The Select and the Tooltip run in every host, the toast in each registry host's slot; reduced motion fades the Dialog and the Sheet with no transform.
- `tests/e2e/select-outside-press.spec.ts` holds R69 (D-110). A tap on a Base UI Select option in Playwright's WebKit at 375 stays a named `test.fixme` (wave 2 open issue 1's kind; a real iPhone is unconfirmed).
- `tests/e2e/restyle-trace.spec.ts` holds D-110's figures as ceilings, in Chromium. The Firefox and WebKit legs are left for slice 5.

**Δ-231 · `board-core` and the keyboard grab.** `APPROVED` Kaleb, 2026-12-16, with his change (Δ-247): on `w5-board-drag` he wrote "Ok feels good but when selecting the around ring only appears when you move the card this shows a little delay the selection ring should appear when you long press so as soon as the click is long enough to be a move then it appears not when yo ustart moing otherwise the functions work", so a mouse or pen press held still for 200ms now shows the lifted ring on the card before it moves (Δ-247). (slice 3's own) · within D-111.
- `board-core.ts`, no React and no DOM: the layout (columns and their values, folded or not), `step()` for every key, the grab machine (`lift`, `moveGrab`, `aimGrab`, `dropGrab`, `cancelGrab`), `moveValue`, `dropIndex` (the number of card midpoints above the pointer), `autoScroll` (48px from an edge, up to 16px a frame), `limitState` (under, at, over) and the words in French and English, chosen by the nearest `lang` (French when it is not English). `tests/components/board-core.test.ts`.
- **The highlight.** The cards are one Tab stop, the highlighted card's title (roving `tabindex`). J and K or Down and Up move in the column; Right and Left go to the card at the same place in the next column that has cards, or to its last (an empty or folded column is skipped); Home and End the column's ends, Ctrl+Home and Ctrl+End the board's; no wrap. Enter or O opens. A column's own buttons ("+", "•••", the folded strip) keep their Tab stops (slice's reading: a button no key reaches fails 2.1.1). The controls inside a card (the owner, its "•••") take no Tab stop; A and Shift+F10 reach them.
- **The grab.** Space lifts the highlighted card; Up and Down move its slot in the column, clamped; Left and Right move it to the neighbouring column at the same place, clamped, a folded column taking it at its top; Space or Enter drops; Escape, Tab, a press anywhere or the focus leaving the board cancels. A drop at the place it came from says "Déplacement annulé." and calls nothing. A locked card does not lift and says "<titre> est verrouillée."
- **S, A and the menu key.** S opens the status `Picker` over the card, the columns its options; the card lands at the top of the one picked (`via: "keyboard"`; slice's reading). A opens the owner's control (a function slot gets `{ open, onOpenChange }`; a plain node's first button is pressed). Shift+F10 or the menu key opens the card's "•••". `data-single-keys="off"` turns J, K, O, S and A off; the arrows, Space and Enter stay.
- **The words.** One polite `role="status"` region for the board and one hidden instruction every title points at: "Espace pour soulever, flèches pour déplacer, Espace pour déposer, Échap pour annuler. S pour changer de colonne." Each step: "<titre> soulevée. <colonne>, position 2 sur 6.", "<colonne>, position 1 sur 4.", "Déplacée vers <colonne>, position 1.", "Déplacement annulé." A repeated sentence gets a no-break space so it is read again. Each column's heading holds its count in words ("3 commandes sur 2, plein") while the visible "3 / 2 Plein" is `aria-hidden`. Chromium reads a space before that hidden comma ("En production , 3 commandes…"); a screen reader says the same.
- **The pointer drag.** A mouse or pen lifts after 4px; a touch after a 500ms press that stays within 8px (ListRow's `LONG_PRESS_MS` and `LONG_PRESS_SLOP`), before which it scrolls. Since Kaleb's change (Δ-247), a mouse or pen press held still for 200ms first shows the lifted ring on the card where it sits, before it moves; a touch shows it at the long press. A copy of the card follows the pointer on `--shadow-3` (on `<body>`, `aria-hidden` and `inert`); the card's own place stays empty; the cards of the target column slide on `--motion-duration-standard` to open the slot (none under reduced motion); the target column takes a 2px inset `--interactive-selected-border` line. Within 48px of the board's sides it scrolls sideways, within 48px of a list's ends the list scrolls. A drop outside every column, Escape, or `pointercancel` puts the copy back on `standard`; a press under 4px opens the card. The board keeps a non-passive `touchmove` listener so a lifted card's touch does not pan the page.
- Defaults (slice's readings): the page's items in a card's menu come after the three moves; a column's "•••" holds "Replier" then the page's items; the Board reads its layout from its children's `data-*` in the DOM, so a page passes no layout prop.

**Δ-232 · `ud-board`.** `APPROVED` Kaleb, 2026-12-16 (slice 3's own) · within D-111 and D-83.
- The Board's twin in `css/components.css`: `ud-board` (a region), `ud-board-column` (a `<section>` named by its heading), `ud-board-column-header`, `ud-board-limit` (`data-at`, `data-over`), `ud-board-cards`, `ud-board-card`, `ud-board-card-title` (a link or a button stretched over the card, the press layer and the focus ring on the card) and `ud-board-card-meta`. The hidden count is `data-slot="board-column-count"`, hidden by the stylesheet for both twins (slice's reading: no new class). `data-collapsed` folds a column to its 44px strip, its name set vertically; a static strip is no button, since it opens nothing without script (slice's reading).
- `--board-column-width` is read here, clamped to 280 to 320, so it leaves `SCREEN_HOOKS` in `scripts/test-registry.mjs`: it is the component's own width now, not a screen's hook (Δ-224 said the stub would read it until the Board did).
- Under 768px: `scroll-snap-type: x mandatory`, each column `calc(100% - 3rem)` and `scroll-snap-align: start`; a drag turns the snap off while it runs. Forced colours: a card takes a 1px `CanvasText` border, the drop target the focus ring's outline, a lifted card its outline in `Highlight`.
- The press layer: `ud-board-card-title` joins `PRESSED_CLASSES` in `bin/rules.mjs`; `tests/motion-adoption.test.mjs` exempts the folded strip's toggle and the card's title, whose press is the card's layer.
- `examples/static-catalog.html` "Où en sont les commandes" (four columns: one over its limit, one empty, one folded), the MIRROR line in `tests/component-css.test.mjs`, the workbench's static rows, and `tests/contrast.test.mjs` (the ink and the quiet text on the column, the ink on the hover and pressed tones, the focus ring on the card's hover).

**Δ-233 · `ops-board`.** `APPROVED` Kaleb, 2026-12-16 (slice 3's own) · within D-111.
- `?page=ops-board` (`showcase/src/pages/ops/OpsBoard.tsx`, `ops-board.css`): the queue's jobs as cards in their status columns, Draft quote to Picked up, in the ops shell (the sidebar's "Board", Production / Board). English, as the other ops pages.
- "In production" carries the limit 6 and sums its pieces ("N pieces" under the name); "Picked up" starts folded (the data has no "Delivered": slice's reading of "the done column") and takes drops at its top; only "Draft quote" has a "+" ("New quote", which says the quote form is GlobalVision's).
- A card is the job's title, its due date (the queue's `DueDate`) and its owner (a ghost `Picker` showing an `Avatar` `sm`, with the first name beside it since question 73: the queue's `Person`); its menu adds "Open the job page". A press opens the W4 peek with `JobPeekBody`, docked beside the board from 1024px; the peek starts closed here (slice's reading: the board is the overview, the queue auto-opens its first row at a desk).
- Every move applies at once and offers Undo for 8s, which puts the card back in its column at its place with its status (Kaleb, undo: "Apply now, 8s Annuler toast (Recommended)"). The order in a column is kept per page view; a status changed in the peek lands the card at the top of its new column, as S does.
- `tests/e2e/board.ts` with one spec file per engine (`board.spec.ts` for Chromium, `board-firefox.spec.ts`, `board-webkit.spec.ts`): the mouse drag across and within columns, the edge scroll, a drop outside and Escape cancelling, Undo, a press opening the peek, the keys, S, "Move to…", Full over the limit, a drop on the folded column, and at 375 the snap, the 44px "•••", "Move to…" and no sideways scroll. Chromium adds the touch drag (its own touch events), axe at rest and with a card lifted at 1280 and 375 in both themes, and the `board-matrix` baseline. `tests/e2e/pages.spec.ts` covers the page at 1440 and 375 in four quadrants.

**Δ-234 · The codemod.** `APPROVED` Kaleb, 2026-12-16 (slice 3's own) · within D-109.
- **Kaleb, `asChild` (2026-12-15):** "Remove it; the codemod converts (Recommended)". `scripts/codemod-v5.mjs` does it, as plan 3.8 says: `node <checkout>/scripts/codemod-v5.mjs [--write] [--ui @/components/ui] [--include-ui] [--report file] <paths…>`. A dry run by default (a diff per file, the report, nothing written); `--write` applies; a second run changes nothing. TypeScript from the target project first, then this repository's; the text spliced by node positions. It skips `node_modules`, `.next`, `dist`, `build`, `out` and the ui folder (unless `--include-ui`). Exit 0, or 2 when a file does not parse (that file is left alone).
- **What it touches:** elements whose local name is imported from `<ui alias>/<item>`, or from a relative path ending in the ui folder's name and `<item>` (slice's reading of "a relative import"), for the items and exports in its table: the six `render` users, Dialog, Sheet, Select, Tooltip, Tabs, Checkbox, Switch, Slider, ConfirmDialog and ResponsiveCollection. `tests/components/codemod-v5.test.ts` holds each item's exports equal to the registry file's PascalCase exports.
- **The rewrites:** plan 3.8's seven. `asChild` and `asChild={true}` count; the innermost is done first and the file parsed again. The state classes take the bracket form, `data-[checked]:`, `data-[active]:`, `not-data-[active]:`, `data-[open]:`, `data-[popup-open]:` (slice's reading: the plan wrote `data-active:`, the same selector in Tailwind v4; the bracket form matches slice 1's Breaking line and the registry's own classes), and on a trigger `closed` becomes `not-data-[popup-open]:` (slice's reading; the plan named only `open`). On a `SelectItem`, `checked` and `unchecked` become `data-[selected]:` and `not-data-[selected]:`, Base UI's attribute for the chosen item, as Δ-228 and Breaking 2 say (lead's reading, added on the merge: slice 3 built the codemod before slice 2's Select landed, and mapped them to `data-[checked]:`). They apply on the Base UI parts and on the element an `asChild` hands one, never on our own parts (NavGroup's `data-state` stays ours). One rename beyond the seven: `TabsContent`'s `forceMount` becomes `keepMounted`, as slice 1's Breaking line promised (Δ-223).
- **Reported with the file, the line and the step, never rewritten:** a dynamic `asChild`; no child, several, text, a fragment, a comment or a conditional child; `asChild` on a root or one of our plain parts; `group-data-[state=…]` and `peer-data-[state=…]`; a state class it cannot map (`delayed-open`, an arbitrary `[data-state=…]`); `data-state` in a test file and `[data-state=…]` in CSS; `data-scroll-locked` and `--removed-body-scroll-bar-size`; Radix's `onEscapeKeyDown`, `onPointerDownOutside`, `onInteractOutside`, `onOpenAutoFocus`, `onCloseAutoFocus` and `forceMount` on the overlays, with the Base UI way; Slider's `onValueCommit` (rename it `onValueCommitted`) and `inverted`; a `render` expression on a button part (add `nativeButton={false}` if it is not a button); a `Select` whose items it cannot see (a component or an expression with no `SelectItem` in sight) without `items`; `asChild` on a part that is not this registry's, naming the registry part a stock shadcn file moves to (`dropdown-menu` to Menu, `popover` to Popover, `collapsible` to Disclosure, `sidebar` to AppShell and NavItem, `breadcrumb` to Breadcrumbs, `alert-dialog` to ConfirmDialog).
- **A link in a Dialog or Sheet trigger or close is left and reported** (added after wave 5's final check): `asChild` on `DialogTrigger`, `DialogClose`, `SheetTrigger` or `SheetClose` around an `<a>`, an element with `href`, a `Link`, `NavLink` or `NavItem`, or an element that hands one on through `render` or its own `asChild`. Base UI gives a non-button trigger or close `role="button"` (its `useButton`), where Radix's `asChild` left the link a link, so the rewrite turned a phone nav's links into buttons (Δ-239). Left untouched rather than rewritten and reported: the leftover `asChild` fails the type check and cannot be missed, where the rewrite type-checks and ships the buttons. The element is left as it came too (no state class mapped on it). The report gives the hand move: a controlled Sheet or Dialog (`open` and `onOpenChange`) whose links close it in `onClick`, as `examples/operations-queue.tsx` does. A Select trigger (`combobox`), a tab (`tab`) and a tooltip trigger (no role) keep their own role, so a link in them is still rewritten. Fixture: `globalvision/components/nav/phone-nav.tsx`, with a `SheetClose` around a `Button` as the control.
- **Fixtures:** `tests/fixtures/codemod-v5/input/` and `expected/`, placeholder code shaped like GlobalVision (the `@/components/ui` alias, a relative import, its own ui folder, Next.js links) and Boutique (an alias import `Badge as Tag`, a sheet, CSS, a test). The test runs the script on a temporary copy: the dry run leaves the disk alone, `--write` equals `expected/`, a second run changes nothing, the report lists each hand edit, a broken file exits 2, and the table matches the registry.
- `tests/components/setup.ts` stubs the canvas only where a DOM exists, so a test may run under `// @vitest-environment node`.
- No wave 5 agent runs it on another repository; slice 5 runs it on this repository's `showcase/`, `examples/` and `tests/`. The size of the work, read only at slice 1: GlobalVision about 1,290 files with `asChild` (mostly its own shadcn copies, which keep their API until they move), about 170 `data-[state=…]` uses, 8 `onValueCommit` or `forceMount`; Boutique 122 files with `asChild`, 32 `data-state`.

**Δ-235 · `grid-core`.** `APPROVED` Kaleb, 2026-12-16 (slice 4's own) · within D-112.
- `grid-core.ts` installs with `edit-grid` as a lib and imports nothing (no React, no other item), so a server or a test reads the grid's rules alone: `move` (the cursor, clamped at the edges, never wrapping), `nextEditable` (Tab's next editable cell, wrapping rows), the mode machine (`nextMode`: navigating, editing, pending), `cellKey` (a key, the cell's place and kind and the mode in, one action out), `parseNumber` (French and English marks: "1 234,50", "1,234.50", "12,50 $", "$12.50", a true minus; null on a value it cannot read), `formatMoney` and `formatNumber` (fr-CA or en-CA, CAD by default), `sum` (in cents, so 0.1 + 0.2 sums to 0.3), `clampWidth` and the storage key, and the words in French and English. Since question 69 (D-112): `pendingKey`, `pendingOf` and `rowAsCounted`, the row as the totals count it while a figure saves.
- Slice's readings, for the keys the plan leaves open: a second click on the active cell edits, as a double click does; Shift+arrows are not taken (one cursor, no range); Alt+arrows in the body are not taken (only a header resizes); a typed key on a choice opens it without picking; Enter on a header opens its menu and Space there does nothing; a blur with a value that does not validate keeps the editor open and marked; Ctrl or Cmd+Z, Shift+Z and Y go to the Toaster's guard, so a field's own undo wins while editing.
- `tests/components/grid-core.test.ts` (50 tests).

**Δ-236 · The grid under 768.** `APPROVED` Kaleb, 2026-12-16 (slice 4's own) · within D-112.
- Under 768px only the list mounts (`ResponsiveCollection mount="one"`): `ListRow`s, the line's name as the title, the last summed column as the meta (Kaleb, labels: "E. Show less (Recommended)"), the row's "•••" menu; 25 a page with the phone `Pagination` (Kaleb: "Previous, Page 5 of 12, Next (Recommended)"); the totals under the list in a `<dl>`; grouping is not shown. A locked line's lock is the row's leading icon and its reason the row's description, for a screen reader.
- A row opens a `Drawer` (`size="full"`) holding a `PropertyList`: `EditableText` for text, number and money, `NativeSelect` for a choice, `Switch` for a toggle, and a read-only `Property` with its lock for a locked, computed or not editable value. The commit, the refusal and the undo are the grid's; a refusal is said once, by `EditableText`'s error toast.
- Nothing scrolls sideways at 375.

**Δ-237 · `ops-costs`.** `APPROVED` Kaleb, 2026-12-16 (slice 4's own) · within D-112.
- `?page=ops-costs` (the stub slice 1 routed, W5-01) is job J-2431's ten cost lines (Boréal Café, "Staff kit: tees, caps and aprons"): Line, Method (choice), Supplier (choice), Qty, Unit cost (money), Total (computed, summed), Billable (toggle). English, as the other operations pages. Placeholder suppliers (In house, Blank wholesaler, Digitizer, Freight), no real company.
- "Setup and proof" is on invoice F-1042 and locked. The fake server takes `FAKE_DELAY` (800ms) for every save and refuses a unit cost change on "Digitizing, cap logo", which it says was invoiced on F-1043 after the page opened (slice's reading: the plan's "the invoiced line" is already locked, so the refusal needs a line that still looks editable).
- The header's Display (`DisplayOptions`) hides and shows the columns, kept in the page's saved view; a column hidden from its header menu comes back there.
- `tests/e2e/pages.spec.ts` lists it (both widths, four quadrants); `tests/e2e/edit-grid.spec.ts` runs its keys, refusal, lock, undo and redo, widths, hidden columns and the 375 list.

**Δ-238 · Redo.** `APPROVED` Kaleb, 2026-12-16 (slice 4's own) · amends D-77 ("No redo."). Closes W3-36 (wave 3 approval: "The redo keys, Ctrl or Cmd+Shift+Z and Ctrl+Y").
- `undo-core.ts` keeps a redo stack beside the undo stack (the last 20 each). An undo moves its entry to the redo stack when the entry has a `redo`; a new change empties the redo stack, as every editor does. `isRedoShortcut`: Ctrl or Cmd+Shift+Z, or Ctrl+Y (never Cmd+Y, which is the browser's history on a Mac; never with Alt). `shouldHandleRedoKey` has Ctrl+Z's guard: never in a text field, a select or an editable region, whose own redo wins.
- The Toaster (`toast.undo(title, onUndo, { redo, group })`) and the static twin (`udStatic.toast.undo`, `udStatic.redo`) take the keys. A redo shows "Rétabli : <title>" ("Redone: <title>") for 5s, a success toast; a redo that fails shows "Impossible de rétablir" ("Couldn't redo") until closed.
- `group` is new: a new undo toast of the same group replaces the open one (the earlier closes at once), and every change stays its own entry on the stack, so Ctrl+Z walks back one at a time. The edit grid uses it with its id. Additive: a call with neither option works as in v4.
- "Toasts and undo" in DESIGN.md loses "There is no redo" and gains the Redo line.

**Δ-239 · The repository on `render`; `asChild` is gone (W5-25).** `APPROVED` Kaleb, 2026-12-16 (Question 71, `w5-q-aschild`, option a, "Yes, removed outright": as built.) (slice 5's own) · within D-109. Kaleb, `asChild` (2026-12-15): "Remove it; the codemod converts (Recommended)".
- The codemod ran on this repository's `showcase/`, `examples/` and `tests/` (never on another repository): `node scripts/codemod-v5.mjs --write --ui @/components/ui --include-ui` over those folders, `tests/fixtures/codemod-v5/` left out. It read 294 files, changed 20 and listed 113 hand edits; each was done or is a Radix part that keeps `asChild` on purpose (the frozen v4 copies in the compare blocks, the `host=radix` fixture's own Radix dialog), an attribute this repository writes itself (`data-state` on TableRow, the matrix, the toasts), or a frozen file (`showcase/public/frozen/v3.10.0/`). On Git Bash, `--ui @/components/ui` must be passed with `MSYS_NO_PATHCONV=1` (the shell rewrites the leading `@/`), or left out, as it is the default.
- `as-child-shim.ts` is deleted, with its `core` line and every part's `asChildToRender` call; no part's props type has `asChild`, so TypeScript rejects it (`registry/test-support/no-as-child.ts`, which `npm run typecheck:registry` and `tsc --noEmit -p .` read; `tests/components/render.test.tsx` holds that file in place). `scripts/test-registry.mjs` holds that no file under `registry/`, `showcase/src/`, `examples/` or `tests/` names `asChild`, except the frozen v4 copies, the codemod's fixtures and tests, and, line by line, a `<RadixDialog.* asChild>` in the fixture and a `<V4*.* asChild>` in the compare blocks.
- Found while removing the shim: Base UI's `useRender` lets the `render` element's own props win over the part's, children included. A `render={time}` whose element carries children replaces the part's own icon, spinner or count. `DueDate`'s overdue badge would have lost its icon; it now passes a childless `<time>` and keeps its label as the Badge's children. The codemod reports a `render={expression}` on Button, Badge or NavItem (the parts that draw content of their own) with that step; a JSX `render` it writes itself is always childless.
- The compare blocks' live triggers named the v4 and the v5 parts through one alias with `asChild`; on the v5 side, with the shim gone, that drew a button inside a button. Each side now composes its own way: `V4Dialog.DialogTrigger asChild` and `<DialogTrigger render={<Button />}>`.
- Hand edits: `examples/operations-queue.tsx` spread `asChild` conditionally (`{...(inSheet ? { asChild: true } : {})}`), which the codemod cannot see; its nav first wrapped each link in `<SheetClose nativeButton={false} render={item} />`, which made every link a `role="button"` (Base UI gives a non-button Close that role; `layout-audit.spec.ts` caught it in the verify pass). The sheet is now controlled and each NavItem link closes it through `onClick`, so the links stay links with `aria-current="page"`. A consumer's `<SheetClose asChild><Link>` would meet the same trap, so the codemod leaves that `asChild` in place and reports it with this hand fix (Δ-234). Comments and test names that said `asChild` now say `render`.

**Δ-240 · Radix out, and `core` (W5-26).** `APPROVED` Kaleb, 2026-12-16 (Question 74, `w5-q-core`, option a: `core` as built.) (slice 5's own) · within D-109.
- No registry item names an `@radix-ui` package; `RADIX_LEFT` is asserted empty. `package.json` keeps the Radix devDependencies only for the frozen v4 copies (Δ-221) and the `host=radix` fixture; `@radix-ui/react-slot` is no longer imported anywhere and goes with them in v5.1.0.
- `core`'s list and its cost are in D-109. `scripts/test-registry.mjs` asserts `core` names no `@radix-ui`, `@tanstack`, `react-day-picker` or Swiper in its dependencies or its files' imports; that every item wholly in `core` brings its own dependencies and registry dependencies into it; that DataTable, DatePicker, Gallery, Board, EditGrid, TaskCheck, Timeline and Avatar stay out; and that `core` installs sonner. `scripts/test-registry-install.mjs` installs `core` into a clean React 19 and Tailwind 4 application and checks the joined items' files, sonner, no Radix package, no TanStack, react-day-picker or Swiper, and no shim.
- The docs of each joined item say "In core since v5.0.0"; the Board's say it stays out as one screen's part (D-111).

**Δ-241 · The cost again, and the `ResponsiveCollection` default (W5-27).** `APPROVED` Kaleb, 2026-12-16 (Question 75, `w5-q-mount`, option a: `mount="one"` by default, as built.) (slice 5's own) · within D-109 · amends D-89 (APPROVED): the default becomes "one".
- The cost table and its reading are in D-109. The script stays in the session's scratch, as slice 1's did (D-76's method).
- `ResponsiveCollection`'s `mount` defaults to `"one"`: after hydration only the layout that fits is in the DOM. The server render and the first client render write both, hidden by CSS (`data-mount="one"`), so nothing flashes and nothing mismatches. `mount="both"` keeps v4's behaviour; the codemod writes it on every call site that does not say, and the showcase and the examples keep the codemod's `"both"`. Tests: the default mounts the desk layout alone at a desk width, the server writes both, and `"both"` keeps both (`tests/components/responsive-collection.test.tsx`). The workbench page shows the default and a "Mount both" example.

**Δ-242 · "More (n)".** `APPROVED` Kaleb, 2026-12-16 (Question 78, `w5-q-held`, option a, "Yes, in v5.1.0": held, as cut.) (slice 5's own) Moved to v5.1.0, on the cut line (W5-30): slice 5's time went to the integration and the hardening, in the brief's order. At 375 the queue's fourth view tab is still cut off ("Embr…"). Listed under "Later" in `wave-5-approval.md`.

**Δ-243 · Virtual ListRows.** `APPROVED` Kaleb, 2026-12-16 (Question 78, `w5-q-held`, option a, "Yes, in v5.1.0": held, as cut.) (slice 5's own) Moved to v5.1.0, on the cut line (W5-31). W3-15 stays open in D-89. Listed under "Later" in `wave-5-approval.md`.

**Δ-244 · `static-admin.html` and the Python helpers.** `APPROVED` Kaleb, 2026-12-16 (Question 78, `w5-q-held`, option a, "Yes, in v5.1.0": held, as cut.) (slice 5's own) Moved to v5.1.0, on the cut line (W5-32): `showcase/static-admin.html` and `list_row()`, `link_tabs()`, `pagination()`, `breadcrumbs()`, `description_list(dense=)` and `board()`. Listed under "Later" in `wave-5-approval.md`.

**Δ-245 · Tests, forced colours, engines and open issues (W5-28).** `APPROVED` Kaleb, 2026-12-16 (slice 5's own)
- **Forced colours, the board and the grid** (`tests/e2e/forced-colours.ts`, Chromium and Firefox; WebKit paints no forced palette, a named skip): a card keeps a 1px edge in a system colour, the column a move would land in a solid ring, the lifted card a Highlight outline; the grid's active cell, its editor and an invalid figure each keep a solid outline that is not Canvas.
- **The edit grid's cells in forced colours:** every cell carried `outline: 2px solid transparent` at rest, which forced colours turn CanvasText, so the grid drew a 2px box round each cell and the active cell looked like the rest. A cell now has no outline at rest; the active one takes Highlight in forced colours and an invalid one CanvasText. The forced-colours test holds that an idle cell has no outline. Outside forced colours only text antialiasing moved, in one row of `edit-grid-matrix` (regenerated after reading its diff). The same test found that Firefox showed no ring at all on a cell the arrows reached after a click (the transparent outline had hidden it in forced colours): a move by key now focuses with `focusVisible: true`, a click still shows none (slice's reading).
- **The restyle trace in Firefox and WebKit** (`restyle-trace-firefox.spec.ts`, `restyle-trace-webkit.spec.ts`, sharing `restyle-trace-engines.ts`): D-110 has what they check and why they cannot count elements. Both engines draw overlay scrollbars headless (0px; Firefox's `ui.useOverlayScrollbars` and a styled `::-webkit-scrollbar` did not change it), so the classic-scrollbar case stays Chromium's.
- **`:has()` and `data-popup-open`** (D-110's open issue): `ud-list-row` and `ud-board-card` read `aria-expanded` inside `:has()`; `tests/component-css.test.mjs` holds that no `:has()` in `css/components.css`, and no `has-[…]` class in a registry part, reads `data-popup-open`. The IconButton page's remaining cost is an open issue for v5.1.0 (D-110): the bisection scripts are in the session's scratch (`waves/w5/w5-s5/has/`).
- **A ConfirmDialog compare block** (slice 2's cut line): the frozen v4.3.0 ConfirmDialog (`showcase/src/workbench/v4/confirm-dialog.tsx`, taken with `git show bcb1576`, its dialog import pointed at the frozen v4 Dialog beside it) beside the v5.0.0 one, open in a frame and live.
- **The ghost Picker's right edge** (wave 4 open issue 4): its hover and pressed fill reached 8px past the column on the left (`-mx-2`) and ended 8px short on the right (`w-full`). It is now `w-[calc(100%+1rem)]`, 8px past both edges; a caller in a row of controls still sets `w-auto mx-0`.
- **Wave 4 open issue 1** (`workbench.spec.ts`, "a forced cell shows the real state", 48 pixels against 16) was closed by wave 4's verify pass (`SHADE`, a pixel counts when a channel moves by more than 8 of 255) and passes here.
- **The nesting fixture's words:** the Dialog and Sheet hosts said "A Base UI popup inside a Radix dialog"; they say "A popup inside a Base UI dialog" (and sheet).
- **Axe, the 375 sweep and the engines:** the new and migrated pages ran their axe checks, the board and the edit grid their Firefox and WebKit specs, and the nesting checks all three engines (the figures are in the slice's report and `wave-5-approval.md`).
- **The Approvals link** (D-114): the showcase's toolbar gains "Approvals", a link to `?approve`, with a test in `tests/e2e/approvals.spec.ts`. It sits beside the UDesign name, small on a desk and a full touch target under 768px (slice's reading): drawn as one more toggle among the controls, it made the toolbar wrap at 1280, the ops-queue page then scrolled by 65px, and the command menu's scroll lock restyled the whole page (3,036 to 3,049 elements a cycle against 237 to 247; `restyle-trace.spec.ts` caught it). The toolbar is not in any page baseline (they draw `?embed=1`), so no baseline moved.

**Δ-246 · The checker reads a press the stylesheet gives the buttons a class holds; Field's grouping parts.** `APPROVED` Kaleb, 2026-12-16 (`w5-field-parts` and `w5-batch-code`: as built.) · from GlobalVision's v5 migration (`_coord/globalvision-migration.md`, "For the design system", gaps 2 and 3; `globalvision-migration-plan.md` section 5 asked for the Field parts).
- **The checker (ban 16, press-missing).** In a consumer's `components/ui`, `udesign-check` flagged the registry's own `pagination.tsx` at its page-number `<button>` (line 125 at `9adf8d9`): the file is a primitive, its press lives in `ud-pagination`'s rule (`.ud-pagination > a[href]:active, .ud-pagination > button:not([aria-disabled="true"]):active` in `css/components.css`, so in `dist/tokens.css`), and `PRESSED_CLASSES` lists only classes the stylesheet presses on themselves (`.ud-btn:active`). New in `bin/rules.mjs`: `PRESSED_BUTTON_HOLDERS` (`ud-pagination`), the classes whose stylesheet presses the buttons they hold. A file that wears one lends that press to its plain `<button>`s and to nothing else: a Trigger, an Item, a Root or a `role="button"` still needs a press of its own, and a part's class alone (`ud-pagination-prev`) lends none. Application code is untouched: press-missing reads the primitive folders only, as before.
- **The count,** the 92 files of `registry/new-york/ui` copied into a consumer's `components/ui` and checked: 1 finding before (`pagination.tsx:125`, ban 16), 0 after. Run in place on `registry/new-york/ui` it was the same finding. The stylesheet's other rules that press a child (`.ud-disclosure > summary`, `.ud-nav-group > summary`, `.ud-breadcrumbs a[href]`, `.ud-contact-footer a`, the gallery's Swiper arrows, the board's folded-column toggle) press an element the checker does not read (`summary`, `a`) or sit in a file that already wears a pressed class (Gallery's `ud-gallery-thumb`, Board's `ud-board-card-title`), so no other part had the blind spot.
- **Checker tests** (`tests/checker.test.mjs`, each failing on the old rules): the pagination snippet and its limits; `PRESSED_BUTTON_HOLDERS` kept in step with the `button:active` rules of `css/components.css`; and every registry part, laid out in a consumer's `components/ui`, reporting zero findings. `docs/checker-rules.md` names the holders.
- **Field.** `FieldSet`, `FieldLegend`, `FieldGroup` and `FieldTitle` join `field.tsx`, with shadcn's names and props, so GlobalVision's calls keep working (`<FieldSet>`, `<FieldLegend variant="label">`, `<FieldGroup className="grid gap-4 sm:grid-cols-2">`, `<FieldTitle id>`). `FieldSet` is a `<fieldset>` (`data-slot="field-set"`), named by its legend; disabled, it disables its controls and its legend takes `--interactive-disabled-foreground`. `FieldLegend` (`field-legend`, `data-variant`) is a heading by default: `--text-body` at `--fw-heading`, `--space-4` above what it heads, a `FieldDescription` right after it `--space-2` under it (a title and its description); `variant="label"` reads as a `FieldLabel`, `--space-2` above the fields. `FieldGroup` (`field-group`) stacks fields `--space-4` apart, a caller's grid class winning through `cn`. `FieldTitle` (`field-title`) names a group of controls that one label cannot, through `aria-labelledby`, in `FieldLabel`'s look and disabled colour. The sizes come from each profile's roles, so operations draws them at 14 and 13px and presentation at 16 and 14. shadcn's 12px legend margin and 24 and 28px gaps are off the spacing roles, so they are not taken.
- **Readings (this change's):** `FieldTitle`'s slot is `field-title`, not shadcn's `field-label`, because the registry contract gives each export its own slot and nothing in GlobalVision reads it. No static twin, as for the other Field parts: a static page writes a plain `fieldset` and `legend`. A fieldset's legend is not one of its flex items, so its own margin sets the space to what follows, and the description's pull is a sibling rule on the `FieldSet`; jsdom's selector engine misreads that rule (the escaped `>` and `+` in the class name), so the browser measures it.
- **Field tests:** `tests/components/field.test.tsx` (names, slots, GlobalVision's calls, the spacing and sizes, the disabled colour, axe), `scripts/test-registry.mjs` (the slots, the fieldset and legend, the variants, no spacing off the roles), and `tests/e2e/workbench-coverage.spec.ts` (the spaces measured in both profiles). The workbench page gains "A set under a legend", "A legend as a label", "A disabled set" and "A title for a group of controls".
- **For GlobalVision:** its local `components/ui/field-set.tsx` (`DS-GAP`) and the `design-ok` line on its `pagination.tsx` can go.

**Δ-247 · The ring shows once a press is long enough to be a move (Kaleb's change on the drag).** `APPROVED` Kaleb, 2026-12-16 (his change on `w5-board-drag`; the hold's length and the shadow's easing are this change's readings) · within D-111 · amends Δ-231's pointer drag.
- **Kaleb (2026-12-16, `w5-board-drag`, "Needs a change"):** "Ok feels good but when selecting the around ring only appears when you move the card this shows a little delay the selection ring should appear when you long press so as soon as the click is long enough to be a move then it appears not when yo ustart moing otherwise the functions work".
- **The cause.** The ring he saw is the lifted look, `.ud-board-card:is([data-lifted], [data-drag-copy])` in `css/components.css`: `--shadow-3` and a 2px `--interactive-focus` outline inside the edge, drawn on the copy that follows the pointer. A mouse or pen press made that copy only in the first `pointermove` past `DRAG_THRESHOLD` (4px), so a press held still showed nothing and the ring came with the movement. A touch lifts at its 500ms long press (`LONG_PRESS_MS`), and the copy with its ring shows then, before the finger moves. Measured before this change in Chromium's own touch events (375, `hasTouch`, `pointerType` touch, no move sent): the copy and its outline showed 534ms after the touch began, with no `contextmenu` and no `pointercancel`. Touch needed no change; a test now holds it.
- **The rule.** A mouse or pen press held still for `DRAG_HOLD_MS` (200ms, exported from `board.tsx` beside `DRAG_THRESHOLD`) arms the card: `data-armed` on the card, which then wears the lifted look where it sits (the same rule as the keyboard's lifted card and the pointer's copy, its "•••" shown), its pressed layer gives way, and no copy is made yet. Moving it past 4px then lifts it as before: the copy takes the ring and the card's place stays empty. A release with no move is still a click that opens the card; a quick click, released before the hold, shows nothing new. A move past 4px before the hold lifts at once, as before. A locked card, and a press on a card's owner or its "•••", never arm. Touch keeps its long press: the ring at 500ms, before any move; before it a finger that moves scrolls.
- **Why 200ms (this change's reading):** it is the drag delay Windows itself uses (OLE's `DD_DEFDRAGDELAY`), after which a held button counts as a drag there too. An ordinary click is released before it, so a click shows no ring, and 200ms still reads as at once to a hand that holds.
- **The look.** The ring (the outline) shows at once; only the shadow rises, on `--motion-duration-fast`, inside `prefers-reduced-motion: no-preference`, so under reduced motion nothing animates. Under forced colours the armed ring is an outline in `Highlight`, as the lifted card's, so it stays when the palette drops the shadow.
- **The mark is the card's own (this change's reading):** the board writes `data-armed` on the card's element, not through React state, so the ring waits for no render of the board; React does not manage the attribute, so a render leaves it. Measured in this repository's development build: a press that moves the focus to a card keeps the page busy about 200ms while it draws the new highlight, so there the ring shows about 340ms after the press; through React state it waited for one more render of the whole board. Δ-248 takes that busy time down.
- **No static twin to match:** a static `ud-board` has no moves (Δ-232), so nothing arms there.
- **Tests:** `tests/components/board.test.tsx` (the hold's value; a mouse and a pen arm at 200ms with no copy, a render keeps the mark, a release opens; a quick click shows nothing; armed, a move lifts; a move before the hold never arms; a touch arms nothing at 200ms and shows its copy at 500ms with no move; a locked card, the owner and the "•••" never arm), `tests/component-css.test.mjs` (the shared lifted rule, the forced colours Highlight, the easing only under no-preference and never on the outline, the pressed layer), `tests/e2e/board.ts` in Chromium, Firefox and WebKit (a mouse held still arms before any move, then lifts; held and released, it opens; a quick click never arms), `tests/e2e/board.spec.ts` (touch: the ring at the long press before any move; reduced motion) and `tests/e2e/forced-colours.ts` (the armed card's Highlight outline, Chromium and Firefox).

**Δ-248 · A focus change on the board draws two cards, not the board.** `PROPOSED` (no visible change; within D-111; follows Δ-247's note on the development build) · the performance check after Kaleb's change on the drag.
- **What was slow.** Δ-247 found that a press on a board card that has not the focus yet kept a development build busy about 200ms, so the armed ring could show about 340ms after the press instead of 200ms. Measured with a stand-in React DevTools hook in Chromium (1280, `?page=ops-board`, a press on J-2421's title): the focus change made one commit of 466 components, the whole page: the page, the Board, its 7 columns, all 14 cards and their 14 Pickers and menus. Two causes: the Board's context was a new object at each render and held the highlight and the Tab stop, so every card drew again on every focus change; and the page holds the highlight as its own state (for the peek), so it built every column and card again.
- **The change.** The highlight and the Tab stop live in a small store the Board keeps; each card reads only whether it is the highlighted card and the Tab stop (`useSyncExternalStore`), so a focus change draws the card it leaves and the one it reaches. The context holds what changes rarely, memoized, and its handlers are stable (they call the latest ones). `?page=ops-board` memoizes its columns and cards on what they show (the jobs, their order, the folded columns, the saves, the peek's card). After: two commits, 139 components (the page's frame and the Board, none of its columns or cards), then 34 (the two cards). A page that holds the highlight itself should memoize the cards it passes the Board in the same way (the `highlight` prop's comment says so).
- **The numbers** (headless Chromium, nine presses a run, medians; "busy" runs from the press to the end of its task, so it is the earliest the ring could draw; another session's tests ran on the same machine, so single runs vary). React's development build, bundled (`vite build` with `NODE_ENV=development`, served by `vite preview`), three runs taken in turn: before 154, 130 and 214ms, after 48, 51 and 56ms. Vite's own dev server: before 163 and 161ms, after 35 to 112ms. The production build: before 20, 25 and 55ms, after 12, 13 and 16ms. After the change the armed ring showed 203 to 218ms after the press in every run; before it, a run whose press stayed busy past 200ms showed it at 231 and 323ms.
- **Unchanged:** what a card shows and when, the keys, the drag, the peek, the one Tab stop, and `data-armed` written on the card's element (Δ-247).
- **Tests:** `tests/components/board.test.tsx`, "a focus change draws the card it leaves and the one it reaches, not every card" (J, then a press: only those two cards draw their owner; it fails on the Board before this change). The board's other unit, static and engine checks pass as before.

The next derived ID is Δ-249.

## Round 32 - 2026-12-17 (v5.0.1, fixes)

**Evidence:** the `ds-bug` section of `docs/research/2026-12-components/v5.1-gap-inventory.md` (20 items, found while eight projects moved to v5.0.0), the spec `docs/superpowers/specs/2026-12-17-v5.1-refining-design.md` section 5.1 (approved by Kaleb 2026-12-17) and the plan `docs/superpowers/plans/2026-12-17-v5.0.1-fixes.md` (ECH-527). v5.0.1 is a patch: the bugs whose fix adds no prop, no export, no registry item and no token, built in five slices on worktrees off `feat/v4-waves` and merged (`720e2b9` to `01a6708`). Each cause is read in v5.0.0's code (`8d6ce3c`; these files are the same at `3f2c3c4`, where the plan read them). Each fix went test first: the test its record names failed on v5.0.0's code, unless the record says otherwise. The commits cite ECH-527 (the plan's commit messages carry no Δ); each test's name cites its record.

**Moved to v5.1.0:** seven of the twenty need a new prop, option, export, type field or import path, so a minor release. `list-row-router-link`: ListRow's title is a plain `<a>` (`list-row.tsx:852`); the fix is a new `linkAs` prop, as DataTable and Breadcrumbs have. `data-table-current-row`: a new prop, the row a Peek shows, as `ListRow` has `current`. `peek-two-lists`: `peekAddress` (`peek-core.ts:141-184`) already replaces an entry that is not its own; the race is two hooks, one closing by `history.back()` while the other pushes, and the fix is a shared-panel option on `usePeek`, a new option. `undo-result-words`: showing why an undo failed needs the caller's opt-in, a new option, since turning every thrown `Error.message` into toast text would show raw messages from every existing caller; the success word "Annulé" stays (D-77) and GlobalVision adapts on that half. `board-read-only`: the mode can key on `onMove`'s absence, but its instructions need new words in the exported `BoardWords` type, and its look needs Kaleb's approval. `command-item-lang`: a `lang` field on the exported `CommandItem` interface. `appearance-script-client`: `appearanceScript()` must move to a module without `"use client"`, a new import path; it goes with `appearance-provider`, same files. `registry-lint` lands in part: Δ-260 takes its 12 `no-empty-object-type` findings, and its other 88 findings under eslint-config-next 16 (73 React Compiler errors in 15 files, 8 `no-explicit-any` that are TanStack's column value type, 7 warnings) move to v5.1.0.

**Not a record:** `peek-doc-comment`. Peek's usage example puts `PeekTitle` inside `PeekBody`, as its first child, where it takes the side padding, in `peek.tsx`, `registry.json` and `README.md`, as `?page=ops-queue` and the workbench already do: a docs fix.

**Release prep's readings:** small changes the slices left to the merged tree, in their own commits. `scripts/test-registry.mjs`'s slot map lists `confirm-dialog-body` (Δ-255): slice C needed it, slice A owned the file; the bulk bar's workbench note names `--bulk-bar-inset` (Δ-249), and `tests/e2e/list-row.spec.ts`'s bulk bar matrix baseline is taken again for its longer words (one more line in each quadrant, nothing else moved); DESIGN.md "Toasts and undo" says once that the region is named while it holds a toast (Δ-250); DataTable's `scrollLabel` and `rowLabel` comments say what they now name (Δ-256). `tests/release-utils.test.mjs` reads round 31 up to this round and holds this round and the CHANGELOG's v5.0.1 section.

**The final review's fixes,** after release prep, each test first: the ConfirmDialog body's column and `empty:hidden` (Δ-255), the money draft written to 15 significant digits (Δ-258), the lone toast's close tapped in its test (Δ-250). The phone drawer's exact money draft, which the review also asked for, needs a new `EditableText` prop and moves to v5.1.0 (Δ-258). The review's other blocker was `npm run validate`, which exited 1 on four browser tests. The command menu's restyle trace on `ops-queue` at 1280 failed from `e52cdaf` on (3,028 to 3,038 elements a cycle against 280; 238 to 241 at `8d6ce3c`). The projects gallery's line of links made the toolbar's name block 57px, past the controls' 55px, so the page scrolled by 2px and the scroll lock restyled the whole page (D-110's premise: the document does not scroll). With 0.1rem steps the block is 53px and the trace reads 237 to 240 under the unchanged 280. `restyle-trace.spec.ts` holds the premise in the main run. The speed limits run in the `timing` project, alone and after the rest; their limits are unchanged. `workbench.spec.ts`'s engine test reads the v3.9.0 snapshot by name, since v5.0.0 sets the worktree's own 1px offset, and the forced-colours Picker test reads the outline once the highlighted option's colour transition has ended. After the gate, `tests/e2e/dates.spec.ts:173` reads a day's height until the popup's 4px slide has ended (`e64c415`), since a box read mid-slide came back a hair off (44.00003, 43.99997). The gate's single `npm run validate` run: 1,735 passed and 3 failed, the dates race (fixed in `e64c415`), `static-fixes.spec.ts:28` (`net::ERR_NO_BUFFER_SPACE` while two GlobalVision runs held the machine) and `press.spec.ts:86` (the task check's cursor, a flake not explained); the timing step, alone after it, passed 8 of 8.

**Status:** every entry in this round is `PROPOSED`, pending Kaleb's approval in the approval tool (`approvals/v5-0-1.json`, `?approve=v5-0-1`). Nothing here is released: `npm run release -- patch` waits for his go.

**Approved, 2026-12-18:** Kaleb answered v5.0.1 in the approval tool (`approvals/v5-0-1.json`, his answers in `approvals/v5-0-1.answers.json`: 4 of 4 answered, all approved, from 07:24 to 07:25 EST, with no note). `v501-toast-inset` approves Δ-249, `v501-modal-toasts` Δ-250, `v501-static-table` Δ-251, and `v501-batch` Δ-252 to Δ-260, so Δ-259's narrowed interface is confirmed with it. Every entry in this round is now `APPROVED`. The phone drawer's exact money draft, which Δ-258 moved, is built in v5.1.0 (round 33). The release itself (`npm run release -- patch`) still waits for his go.

**Δ-249 · The page owns its bottom inset; the phone BulkBar lifts the toasts by its own.** `APPROVED` Kaleb, 2026-12-18 (`v501-toast-inset`, as built) · `toasts-over-bottom-controls` · amends the toasts' place (D-77; DESIGN.md "Toasts and undo").
- **The cause.** `bulk-bar.tsx:161-167` at v5.0.0: on a phone the floating `BulkBar` wrote `--toaster-inset-bottom` on `<html>` (its height plus 16) and removed it when it closed. That erased the value a page had set for its own bottom bar, so the next toast covered that bar (GlobalVision's `components/mobile-nav.tsx` keeps a watcher to write it back).
- **The rule.** `--toaster-inset-bottom` is the page's: a screen with a standing bottom bar sets it on `<html>` and owns it, and no registry part writes it. The phone `BulkBar` writes and removes its own `--bulk-bar-inset`. The Toaster's `offset` and `mobileOffset` are `calc(max(var(--toaster-inset-bottom, 0px), var(--bulk-bar-inset, 0px)) + 1rem + var(--safe-area-bottom, 0px))`, so the toasts sit above the higher of the two. `--bulk-bar-inset` is the bar's runtime property, as `--bulk-bar-room` is, not a token. DESIGN.md "Toasts and undo", "Place.", says it. The static toast region (`css/components.css`) still reads `--toaster-inset-bottom` alone: a static page has no `BulkBar` script.
- **Visible:** on a phone, a toast after a bulk action stays above the page's own bottom bar (`v501-toast-inset`). Before, at 375 with a 120px page bar, the toast's foot sat at 795 against a limit of 676.
- **Tests:** `tests/components/bulk-bar.test.tsx`, "on a phone, lifts the toasts by its own --bulk-bar-inset and leaves the page's --toaster-inset-bottom alone (Δ-249)"; `tests/e2e/list-row.spec.ts`, "a page's own bottom bar keeps the toasts above it through a bulk action (Δ-249)" (375), and the phone bar's existing test, which reads `--bulk-bar-inset` now; three asserts in `scripts/test-registry.mjs`.

**Δ-250 · Inside an open modal, the toasts behind the front one hold no control; the region is named only while it holds a toast.** `APPROVED` Kaleb, 2026-12-18 (`v501-modal-toasts`, as built) · `toaster-in-modal` · keeps D-77 and Δ-211 (the toasts move into an open dialog's toast slot).
- **The cause.** `toaster.tsx` at v5.0.0 draws sonner unstyled (`:691`), and sonner never hides the toasts behind the front one in a collapsed stack: it scales them to 0.95 and shows their edge, so their buttons stayed tappable under 44px and reachable by Tab, inside an open dialog too. `customAriaLabel` (`:685`) named the region "Notifications" while it was empty, so every open dialog's toast slot held an empty named landmark.
- **The rule.** While the stack is collapsed, a toast behind the front one holds no control: a class on the toast box (`[data-front=false][data-expanded=false]`) makes its buttons `visibility: hidden`, and they come back when the stack opens. It opens on hover and while the focus is in it: `useWaitOnFocus` returns whether the focus is in the toasts, and that drives sonner's `expand`, because sonner closes the stack whenever one toast is left, and a toast arriving then would put the focused control behind the front one. The region is named "Notifications" only while `useSonner()` holds a toast for this Toaster; otherwise its `aria-label` is empty (sonner cannot leave the attribute out), so the section is generic, not a landmark. `aria-live` stays, so the first toast is still announced. A lone toast keeps its close, shown, at 44px. DESIGN.md "Toasts and undo", "Place.", says it.
- **Visible:** a collapsed stack looks the same; the pictures outline the controls the toasts hold inside an open dialog at 375, three before and one after (`v501-modal-toasts`).
- **Tests:** `tests/e2e/overlays-slice3.spec.ts`, with the fixture's new `dialog-three` button (`showcase/src/fixtures-main.tsx`). "inside an open dialog at 375 by touch, the toasts behind the front one hold no control, and each shown control is 44px (Δ-250)" and "the toast region is named only while it holds a toast (Δ-250)" failed on v5.0.0. "the stack stays open while the focus is in it, after a toast leaves and another arrives (Δ-250)", the slice's addition, failed on v5.0.0 (`data-expanded` stayed false) and is the test of `expand`. "the focus entering the toasts opens the stack (Δ-250)" passed on v5.0.0, against the plan's expectation (the Toaster's synthetic mouseover already opened it), and stays as a guard, as does "a lone toast in a dialog keeps its close shown, at 44px (Δ-250)", which since the final review also checks that the close is in view and taps it, and the toast goes. "every timer waits while the focus is in the toasts" now focuses the front toast's close, since the undo toast's close sits behind it and is hidden by design; what it checks is unchanged.
- **Open (v5.1.0):** sonner's own timers (success and info) pause on its internal expanded state, which it resets when one toast is left, so with the focus still in the toasts after that reset such a timer can run again; the undo timers read the Toaster's own `waiting` and are not affected. One possible fix: send the synthetic mouseover again when the toast list changes while the focus is in it. With the stack open, the 4th and 5th toasts (hidden by sonner, opacity 0) still hold buttons Tab can reach, as before; collapsed, the new rule hides them.
- **Review, 2026-12-18** (ECH-527, the v5.1.0 fix batch): the CHANGELOG's "For GlobalVision" line said GlobalVision's e2e filter `section:not([aria-live])` could go. It cannot: sonner 2.0.8 always renders its `<section aria-live="polite">` (`node_modules/sonner/dist/index.mjs`, the Toaster's `createElement("section")`), empty while no toast shows, and the Toaster keeps it, because a live region added only with its first toast does not announce that toast. Δ-250 changed its name only. The line is corrected; no code changes.

**Δ-251 · A static table cell keeps its padding inside its size.** `APPROVED` Kaleb, 2026-12-18 (`v501-static-table`, as built) · `ud-table-box-sizing`.
- **The cause.** `css/components.css:543` at v5.0.0: `.ud-table td` sets `height: var(--row-height)` and its padding on a content box, so on a page with no border-box reset of its own a static row grew by its padding: 56px in operations, not 44.
- **The rule.** `.ud-table th, .ud-table td { box-sizing: border-box; }`: a static row is `--row-height` tall with its padding inside, as `TableCell` is under Tailwind's reset. A presentation row, whose padding is larger than `--row-height`, measures its padding plus its content: 51px, not 77, in `examples/static-catalog.html`. A `th` had no vertical padding, so only its horizontal padding moves inside its width, and the columns of a table with no widths set come out the same.
- **Visible:** static tables on a page with no reset of its own get shorter rows (`v501-static-table`). A page with its own reset (Parquet's `workbench_css.py:31`, Gatts' `app.css`) sees nothing change.
- **Tests:** `tests/component-css.test.mjs`, "a static table cell keeps its padding inside its size, as TableCell does (Δ-251)"; `tests/e2e/static-fixes.spec.ts`, "a static operations table row is --row-height tall, 44 by default (Δ-251)" (56 on v5.0.0). `static-catalog.spec.ts` and `pages.spec.ts` pass with no baseline changed.

**Δ-252 · A segmented ChoiceGroup is as wide as its segments: not reproduced.** `APPROVED` Kaleb, 2026-12-18 (`v501-batch`, as built; no visible change; no CSS change) · `segmented-width`.
- **The finding.** `css/components.css:1774` at v5.0.0 already gives `.ud-choice-group[data-variant="segmented"]` `display: inline-grid; width: auto; max-width: 100%; justify-self: start; align-self: start`. In a block, a flex row, a flex column and a grid, at 1280 and at 375, the group measures as wide as its segments on the unchanged rules. The report comes from GlobalVision's own wrapper: `components/production-cost/dtf/dtf-segmented.tsx` wraps the group in `w-full max-w-full sm:w-fit`, and its comment that "the group itself spans its parent" no longer describes v5.0.0. The wrapper is its own layout choice and can stay or go.
- **Tests:** `tests/e2e/static-fixes.spec.ts`, "a segmented group is as wide as its segments in {parent} at {width} (Δ-252)", 8 tests, kept as a guard: they pass on v5.0.0's rules, and all 8 failed with the segmented width rule taken out for a moment, so they catch the bug if it ever comes.

**Δ-253 · A Select's trigger reads its label alone.** `APPROVED` Kaleb, 2026-12-18 (`v501-batch`, as built; no visible change) · `select-icon-glyph`.
- **The cause.** `select.tsx:143` at v5.0.0: `SelectPrimitive.Icon` rendered the `ChevronDown` with no child, so Base UI passed its default child, "▼", into the `<svg>` as a text node. The page never drew it, but every trigger's text ended with it, for a screen reader and for `toHaveTextContent`.
- **The rule.** The icon's child is `{null}`: the trigger's text is the chosen label, or the placeholder, alone.
- **Tests:** `tests/components/base-ui-overlays.test.tsx`, "draws its chevron with no text: the trigger's text is the label alone (Δ-253)" (a server render, which found the stray node on v5.0.0).

**Δ-254 · ChoiceGroup's required and invalid states are on its radiogroup.** `APPROVED` Kaleb, 2026-12-18 (`v501-batch`, as built; no visible change) · `choice-group-aria`.
- **The cause.** `choice-group.tsx:150` at v5.0.0 spread the rest of the props, `aria-required`, `aria-invalid` and `aria-errormessage` among them, on the wrapper `<div>`, while the element a screen reader enters is the `role="radiogroup"` at `:153`.
- **The rule.** The three are taken out of the rest and set on the radiogroup, never on its wrapper. The props and their type are unchanged.
- **Tests:** `tests/components/choice-group.test.tsx`, "puts aria-required, aria-invalid and aria-errormessage on the radiogroup, not its wrapper (Δ-254)"; the file's axe tests pass.

**Δ-255 · ConfirmDialog's children describe it.** `APPROVED` Kaleb, 2026-12-18 (`v501-batch`, as built; no visible change) · `confirm-children-description`.
- **The cause.** `confirm-dialog.tsx:173-175` at v5.0.0 drew the children after `DialogHeader`, outside the description, so a warning there (Boutique's unmet minimums when closing) was not read when the alertdialog opened.
- **The rule.** `DialogDescription` gets an id. Children that render something (`React.Children.toArray(children).length > 0`) sit in `<div data-slot="confirm-dialog-body" className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 empty:hidden">`, with an id, after the header, and the content's `aria-describedby` names the description, then the body, each only when it is there: children that render nothing (`{late && <p>…</p>}` giving `false`) add no body and no id, and no id points at nothing. The body keeps the content's 16px gap and its one column, `minmax(0, 1fr)`, so nothing moves: a child whose min-content is wider than the dialog (a long address in a `break-words` paragraph, a `truncate` name in a list) wraps or truncates inside it, as it did as the content's own child, instead of widening the body and giving the dialog a sideways scroll. A child component that returns `null` (a warning with nothing to say) leaves the body empty: `empty:hidden` takes it out of the grid, so it adds no row and no gap, and the empty element it names adds nothing to the description. `aria-describedby` is set on the content, so it replaces Base UI's own description id; a `DialogDescription` a caller puts among the children is still read, through the body. The children sit one level deeper: a caller's style on the content's direct children would stop matching. `scripts/test-registry.mjs` lists the new slot.
- **The final review's fixes:** the column (a blocker: the plan's class string had none, and the body's implicit `auto` column grew to its widest child) and `empty:hidden` (an empty body added 16px between the header and the buttons), both read against the plan's rule that nothing moves. The column departs from the plan's literal class string to keep that rule.
- **Tests:** `tests/components/toast-and-confirm.test.tsx`, "announces its children with the description: a warning there is part of what is read (Δ-255)" and "with no description, its children alone describe it; with children false, nothing dangles (Δ-255)"; "points nothing at a missing description" passes as before, and so do the ConfirmDialog browser specs, 320 included. `tests/e2e/overlays-slice3.spec.ts`, with two confirms added to the `?fixture=dialogs` page (`showcase/src/fixtures-main.tsx`): "at 375 a long address and a truncated name among its children stay inside it (Δ-255)" (the dialog's `scrollWidth` is at most its `clientWidth`; it failed without the column) and "a child that renders nothing leaves the gap between the header and the footer as it was (Δ-255)" (16px, as with no children; 32 without `empty:hidden`).

**Δ-256 · DataTable names its table, and each row's title with the row's label.** `APPROVED` Kaleb, 2026-12-18 (`v501-batch`, as built; no visible change) · `data-table-names`.
- **The cause.** `data-table.tsx` at v5.0.0: `scrollLabel` named the scroll region only (`<Table scrollLabel>`, `:862`), so the `<table>` had no name of its own; the title's link or button (`titleFor`, `:555-571`) was named by its cell alone, so a title cell that is a bare figure ("10", the status page's "14:32") or empty named its row "10" or nothing, while `rowLabel` named only the check and the menu.
- **The rule.** The `<table>` carries `aria-label={scrollLabel}`, beside its region's. The title's link or button adds the row label after its cell's text in a `sr-only` span (", UD-2041"), or the label alone for an empty cell, unless one text holds the other as whole words, ignoring case (`holdsText`, slice's reading: no letter or digit may touch the match, so "20" is not held by "UD-2041" and that title reads "20, UD-2041"). The check compares the cell's raw value (`String(cell.getValue() ?? "")`), not its rendered text. An empty `rowLabel` adds nothing, never a stray comma. No prop changes; the two props' comments say what they now name.
- **For a consumer's tests:** a title found by its exact name ("10") is named "10, UD-2041" now.
- **Tests:** `tests/components/data-table.test.tsx`, "names its table, not only its scroll region (Δ-256)", "names the title by its cell and the row label when the cell does not hold the label (Δ-256)", "adds the label to a numeric or an empty title, and nothing when the cell already shows it (Δ-256)" (with "20, UD-2041", which a plain substring check fails) and "adds nothing, and never a stray comma, when the row label is empty (Δ-256)"; the `data-table`, `ops-actions`, `overlays-slice3` and `select-outside-press` browser specs pass.

**Δ-257 · The command menu keeps a source's results as the server found them.** `APPROVED` Kaleb, 2026-12-18 (`v501-batch`, as built; no visible change) · `command-refilters-server`.
- **The cause.** `command-core.ts:277` at v5.0.0: `buildSections` ranked a source's results again with `rankItems`, which drops a score of 0, so a result the server matched on another field (a code, the other language, a fuzzy match) dropped, and the rest were sorted again. GlobalVision put the query in each result's `keywords` to keep them (`components/intelligent-search/intelligent-search-dialog.tsx:95`, `:186`).
- **The rule.** The client never filters a source's results: the server found them. In each group the registered items are ranked and filtered by the query as before, then the source's results follow in the order the source returned them. A group only a source fills still shows, after the declared groups. Recent and the 50-row limit are unchanged, and so is the signature. `command-menu.tsx` already hands over results only for the current query.
- **Tests:** `tests/components/command-core.test.ts`, "keeps a source's results in the server's order, even those it matched on another field (Δ-257)" and "ranks a group's registered items first, then lists its found results; still at most 50 rows (Δ-257)". They hold the "never filtered" half; a test with two results of different scores would also hold "never ranked again" (review, optional). A registered item and a found result with the same id in one group still give two rows with the same key, as before.

**Δ-258 · An EditGrid money field starts with its exact figure in the grid; an unchanged one saves nothing.** `APPROVED` Kaleb, 2026-12-18 (`v501-batch`, as built) · `edit-grid-money-decimals`.
- **The cause.** `edit-grid.tsx:257` at v5.0.0 started a money field with `toFixed(2)`, so an untouched 0,035 $ read "0,04"; `:273` rounds the parse to the cent, and Enter committed it, so an untouched field saved 0,04.
- **The rule.** In the grid (768px and wider), a money field starts with every decimal its value has, at least two, in the language's decimal mark, with no group mark and no exponent ("0,035", "3,00", "-0,035", "1234,50"; "0.035" in English), through a private `plainFigure` that shifts the digits of `String(value)` (`toFixed` writes "1e+21" at 1e21 and throws past 100 decimals). The value is first written to 15 significant digits (`Number(value.toPrecision(15))`), so a figure computed before it was stored opens as the one meant: 0.1 + 0.2 opens as "0,30", not "0,30000000000000004", and 12.5 × 1.15 as "14,375", not "14,374999999999998"; any decimal of up to 15 significant digits comes back exactly, so 0,035 and 1234,50 are unchanged (final review). A field left as it started commits nothing: `commitEdit` calls `commitCell` only when the draft differs from the value's own draft. That check runs after the parse and the validation (slice's reading), so Enter on an empty required cell still says "Obligatoire". A typed figure still rounds to the cent; the three-decimal money column is v5.1.0.
- **The phone drawer:** its `EditableText` starts from the figure it shows, `showValue`'s rounded "0,04 $", since `EditableText` has one `value` for what it shows and what its field starts with, and saves nothing when left as it started. Starting it from the exact figure while it still shows "0,04 $" needs a new `EditableText` prop (the field's starting text), so a minor release: it goes to v5.1.0, with the shared figure draft of that plan's Task 8 (`docs/superpowers/plans/2026-12-17-v5.1.0-parts-and-rules.md`). The final review asked for it in v5.0.1; the patch rule moved it.
- **Visible:** an open money field in the grid starts with "0,035" where it showed "0,04"; the resting cell (`formatMoney`) and the phone drawer are unchanged (`v501-batch`).
- **Open (review):** an untouched field still runs the column's `validate`, on the rounded value, so a validator that accepts 0,035 and refuses 0,04 would refuse Enter on an untouched field; unlikely, left for v5.1.0. The `number` kind still starts with `String(value)`, so 1e-7 starts as "1e-7" (a v5.1.0 note).
- **Tests:** `tests/components/edit-grid.test.tsx`, "money: the field starts with every decimal the value has, at least two (Δ-258)", "money: a figure JavaScript writes with an exponent starts written out in digits (Δ-258)", "money: an unchanged 0,035 saves nothing (Δ-258)" and "money: the field starts with 0.035 in English (Δ-258)"; the first holds 0.1 + 0.2 and 12.5 × 1.15 since the final review (they opened as "0,30000000000000004" and "14,374999999999998" before the 15 digits). "money: an untouched field in the drawer saves nothing (Δ-258)", on the phone, is a guard: it passed before. `tests/e2e/edit-grid.spec.ts` passes and its matrix baseline does not move.

**Δ-259 · The checker leaves a page that mounts React to the tree's AppShell check.** `APPROVED` Kaleb, 2026-12-18 (`v501-batch`, as built; no visible change; the narrowed interface confirmed with the batch) · `checker-static-shell` · ban 27 (`shell`).
- **The cause.** `bin/rules.mjs:289` at v5.0.0 judged an HTML page's shell by its markup alone, so an `operations` page that only mounts a React app (`<div id="root">` and a module script) was flagged for having no `ud-app-shell`, though its shell is the React tree's `<AppShell>` (the status page's `admin.html`, Boutique's `operations.html`).
- **The rule.** A page with a `<script type="module" src=…>` and no `ud-` class is a mount page. An `operations` mount page joins the React tree's check and is flagged only when no scanned file renders `<AppShell>`; a `presentation` mount page is left alone, as before (it had no `ud-app-shell`, so no finding). A page with `ud-` markup is read by its markup, script or not. `docs/checker-rules.md`'s `shell` row says what is flagged and what is left alone.
- **The narrowing (slice's reading, confirmed by the review):** the plan sends any mount page's root into the tree. Built that way, the status page, a `presentation` `index.html` beside the `operations` `admin.html` with `<AppShell>` in `src/components/AdminDashboard.tsx:788`, only moved its false positive to that file; Boutique has the same shape (`participant.html` and `operations.html`). The tree has no import graph to tell which page an `<AppShell>` belongs to, so only an `operations` mount page joins it. `checkHtml(text, add, tree, spacing)` takes the tree third, as `checkJs` does, not last as the plan wrote. Before and after, read only: the status page's shell findings 1 to 0, Boutique 1 to 0, GlobalVision 0 to 0 with identical output.
- **Limits:** a repository with a `presentation` JSX layout, an `operations` mount page and an `<AppShell>` gets the finding on the `<AppShell>` file (before, on the page). `MODULE_SCRIPT` guards `type` with `\b`, so `data-type="module"` counts as a module script; `src`'s guard (`(?<![\w-])`) would close it (review; a follow-up).
- **Tests:** `tests/checker.test.mjs`, "shell leaves a page that only mounts a script to the React tree (Δ-259)" (failed on v5.0.0), "shell still reads a page with ud- markup and a script by its markup (Δ-259)" and "shell leaves a presentation mount page beside an operations one alone (Δ-259)" (fails on the plan's wording).

**Δ-260 · No empty interfaces in the registry.** `APPROVED` Kaleb, 2026-12-18 (`v501-batch`, as built; no visible change) · `registry-lint`, in part.
- **The cause.** Twelve `export interface XProps extends Y {}` in `dialog.tsx` (4), `sheet.tsx` (4), `input.tsx`, `native-select.tsx`, `textarea.tsx` and `tooltip.tsx`, which eslint-config-next 16 reports as `@typescript-eslint/no-empty-object-type` in a product's copies (XKEYSCORE, which copies fewer files, saw 11).
- **The rule.** Each is `export type XProps = Y`, with the same name and members (`export type InputProps = React.InputHTMLAttributes<HTMLInputElement>`); no runtime change. A type alias cannot take a declaration merge as an interface can; nothing on this machine merges into these names, and `interface X extends InputProps` still compiles.
- **Tests:** `tests/components/registry-types.test.ts`, "declares no empty interface, which eslint-config-next 16 refuses (no-empty-object-type, Δ-260)" (it listed the 12 names on v5.0.0); `npm run typecheck:registry`.

The next derived ID is Δ-261.

## Round 33 - 2026-12-17 (v5.1.0, shared parts and rules)

**Numbers:** round 32 ends at Δ-260 (its last line names Δ-261 next) and the last decision is D-115 (round 31), so this round takes the numbers of the plan's "Records" table with no shift: its decisions are D-116 to D-119 and its derived entries Δ-261 to Δ-285. D-116 is written first, by the plan's Task 1; release prep (Task 30) writes the rest from the slices' reports, then the round's last line, the next derived ID. Release prep adds Δ-286, the phone drawer's exact figure that round 32's Δ-258 moved here.

**Evidence:** the spec `docs/superpowers/specs/2026-12-17-v5.1-refining-design.md` (approved by Kaleb 2026-12-17), section 2 (the adoption rule) and section 5.1 "v5.1.0: shared parts and rules"; the gaps in `docs/research/2026-12-components/v5.1-gap-inventory.md`; the items round 32 moved here ("Moved to v5.1.0"); the plan `docs/superpowers/plans/2026-12-17-v5.1.0-parts-and-rules.md` (ECH-527), built on `feat/v4-waves` after v5.0.1.

**Status:** D-116 is `APPROVED`: Kaleb adopted the rule with the spec. Every other entry of this round stays `PROPOSED` until Kaleb answers the approval set (`approvals/v5-1-0.json`, `?approve=v5-1-0`). Nothing here is released.

**Release prep's readings:** the slices' reports give each record's text; release prep wrote it here in round 33's form (D-115's heading form for the decisions, Δ-248's for the derived entries) with the reviews' corrections, and added Δ-286, the phone drawer's exact money figure that round 32's Δ-258 moved here and no task of the plan carried. Each slice was reviewed once, and the fixes the reviews asked for are in their commits (`5c6723a`, `0dc0fad`, `65cf4a7`, `ff61298`, `5f13213`); the smaller findings no slice fixed are each record's "Open". The six slices merged with no conflict (`d3ffdc0` to `806e557`), then the lint (`1833f1a`). The edit grid's matrix baseline is taken again in release prep: its 375 phone frame draws D-118's dividers. The release's single validate run (2026-12-18, two workers, one slot) stopped twice and went on from where it stopped: in the contracts, `tests/release-utils.test.mjs` still held v5.0.1 on top (now v5.1.0's section is checked on top, `d8ae42c`); in the components, one test read the CSS under its old slice marker (`5b2472e`). Its main e2e run then passed 1,758, skipped 43 and failed 2, each fixed and passing alone: `ops-actions.spec.ts:95` pressed Escape before the confirm held the focus, so the key reached the peek under it (the test now waits for the focus, `4c6189b`, 48 of 48 in three runs); the workbench's axe pass found nav-item's two blocks naming their quadrants alike, "presentation, light" twice (each block's quadrants are now named by their block, `61079ac`). The speed limits ran alone after it: 7 of 8 passed; W3-14 (10,000 rows reach the first row within a second of 30) measured 1,012 ms, then 1,045 ms alone. Measured alone again on this machine, holding both slots and taking turns, v5.1.0 and v5.0.1 cost the same, about 880 ms and 940 ms at the median of 8 runs each, and single runs crossed the second on both (2 of 8 on v5.1.0, 3 of 8 on v5.0.1, up to 2,604 ms): the limit holds at the median, and one run alone can cross it. Not a v5.1.0 regression.

**W3-14 is judged by the median of five runs** (Kaleb, 2026-12-18: "Judge by median of 5 runs (Recommended)"). This changes how the test measures, not its limit: after one warm-up load it loads 30 rows and 10,000 rows five times each, in turn, and the median 10,000-row time must reach the first row within 1,000 ms of the median 30-row time. The limit, the rendered-row gates (fewer than 80 at load and after the scroll) and the `@timing` tag are unchanged; the attachment and `W3_PERF_LOG` also hold each run. Run alone on 2026-12-18 (`npm run test:e2e:timing -- tests/e2e/data-table.spec.ts`, one slot): medians 1,907 ms and 2,646 ms, a cost of 739 ms; it passed.

### D-116 · The adoption rule · `APPROVED` Kaleb, 2026-12-17 · reads with D-106

Adopted by Kaleb on 2026-12-17 with the spec: "Adopt the rule (Recommended)".

**Kaleb (2026-12-17),** on the direction: "maybe it should be the other way around where globalvision adapts to the design system that is the goal after all". Until v5.0.0 the design system often grew to fit GlobalVision; from v5.1 the tools adapt to it.

- **1. A product adapts by default.** Where the design system has a part or a rule, the product uses it, even when its own version was nicer.
- **2. The design system adds a part only when two or more tools need it,** or any tool clearly would (a field, a list behaviour, an accessibility need).
- **3. A real one-tool need stays local,** small and marked with its reason, like ECHELON's task row (Kaleb, 2026-12-13: "This is deviation and is accepted because the design system cannot cover it all but it needs to be contained"). The mark is D-106's `DS-GAP` comment; a contained deviation keeps it, with "contained" in its reason, and D-106 is not amended (the spec's call, section 7).
- **4. A rule several tools fight is changed** in the design system, never worked around in each tool.
- **5. The design system's rules outrank a product's own** (Kaleb, 2026-12-13: "per project bans need to be revised. The design system has more authority"). A product's docs may add rules for its own domain; they never restate or contradict a design system rule. D-106 (DESIGN.md "Authority") holds this already, and D-116 reads with it rather than restating it.
- **Where it lives:** DESIGN.md "Adoption", between "Authority" and "Profiles", one short paragraph a point.
- **Tests:** `scripts/test-registry.mjs`, after the "Components" check: the section stands between "Authority" and "Profiles", says its five points ("adapts by default", "two or more tools", "stays local", "is changed", "outrank") and cites D-116.
- **Source:** the spec, section 2; the plan's Task 1.

### D-117 · Confirm where it is safer · `PROPOSED` · amends D-115 (APPROVED): which steps confirm

**Kaleb (2026-12-17),** on the spec: "Confirm for steps that close or finish (Recommended)" (the gap `confirm-where-safer`: Boutique's close step, picks 1 and 2; GlobalVision, Questions 3).

- **The rule:** a confirm replaces the instant undo when a step closes, finishes or hands something off (closing a Boutique, finishing an order, sending to production), when others see the effect at once, or when a warning must be read first. Such a confirm is the neutral one (`tone="neutral"`, D-115's look); a delete stays red. Small everyday edits keep the quiet undo.
- **Why:** closing a Boutique can be reopened, but every participant sees it at once and it carries a warning to read first, so an undo after the fact comes too late.
- **Where:** DESIGN.md "Confirm, last." and the "Never undo." bullet of "Toasts and undo", whose "Undo." bullet now points at it; the confirm-dialog page's rule line and its examples "Confirm or undo (D-117)" and "Open, closing a Boutique"; a comment in `confirm-dialog.tsx`.
- **Visible:** `v510-confirm-safer`.
- **Tests:** `scripts/test-registry.mjs`: "Confirm, last" and "Toasts and undo" name the three cases and cite D-117 (it failed before the rule was written).

### D-118 · On a phone, rows of several lines take the row divider · `PROPOSED` · amends D-70 (APPROVED): "lists none"

**The spec:** "on a phone, rows of several lines get a visible separation (ECH-582)".

- **The rule.** Under 768px, in a list whose rows stack (the `ud-list-rows` container under 40rem; the query reads 39.99rem, as the plan's test does), a row with a second line (a meta or controls) that follows another row takes `border-block-start: var(--row-divider-width, 1px) solid var(--row-divider)`. The line takes its width from the row's top padding, so the row keeps its height (70 in operations, W4-34) and nothing in it moves. A list of one-line rows keeps space only, and so does the task tool's row, one line on its own grid (`[data-scenario="task"]`). React ListRow, the static twin, and DataTable's and EditGrid's phone lists share it. No new token; `--row-divider-width` now also draws this line.
- **Reading (slice's):** the line is decided row by row: a row draws it when it has a second line itself. In a mixed list, a title-only row after a row with a meta draws none, and neither does a row whose only second line is the unselectable reason (Δ-263).
- **Open (review):** deciding on the list (every row after the first, once any row of the list has a second line) would also separate a mixed list's title-only rows: `.ud-list-rows:has(.ud-list-row > :is(.ud-list-row-meta, .ud-list-row-controls)) .ud-list-row + .ud-list-row`. Kaleb's answer on `v510-phone-separation` comes first.
- **Visible:** `v510-phone-separation` (question; built as option a).
- **Tests:** `tests/component-css.test.mjs`, "phone list separation..." (failed on v5.0.1). `tests/e2e/list-row.spec.ts`, "rows of two lines are separated at 375 and not at 1280 (phone-list-separation, D-118)" and "the task tool's one-line rows keep space only at 375 (D-118)"; "in operations a stacked row is 70px" still holds. Baselines taken again: ops-queue, ops-table and ops-costs at 375 in four quadrants each, and the edit grid's matrix.

### D-119 · A tool with one screen has no sidebar · `PROPOSED` · amends D-19 (APPROVED): the operations shell's sidebar

- **The rule.** A tool with one screen leaves the sidebar out: `AppShell sidebar="none"` (static `ud-app-shell[data-sidebar="none"]`). There is one column from 768px. The lockup leads the toolbar. From md, the toolbar, header and panes are inset on the left by `--shell-inset`, as on their other sides. The Appearance setting sits behind a toolbar button that opens it in a Dialog; the question offers it in the toolbar's "•••" menu instead.
- **Who:** Gatts (one nav item and the Appearance disclosure, `TOOLS/gatts-viewer/index.html:30-75`) and Boutique's staff shell.
- **Where:** DESIGN.md "Profiles" (D-19's sentence) and "Layout and responsive behavior" ("No sidebar."). AGENTS.md rule 6 still names the sidebar in an operations screen; a one-screen tool reads D-119 first.
- **Visible:** `v510-no-sidebar` (question; built as option a).
- **Tests:** `tests/components/app-shell.test.tsx`, 4 tests (the one-column test failed before). `tests/component-css.test.mjs`, "a static shell with data-sidebar=\"none\" has one column from 768px (D-119)" (failed before). `tests/e2e/shell-and-record.spec.ts`: one test at each of 1280 and 375, the Appearance dialog with the focus returning, and the static twin (all failed before).

### Derived (v5.1.0)

**Δ-261 · A row with nothing to open reads as text.** `PROPOSED` · `list-row-static`.
- **The rule.** A ListRow with neither `href` nor `onOpen` (a machine with its switch) has a `<span>` title with the title's slot, class, roving Tab stop and description. The row carries `data-static`: no hand, no hover tone, no press tone. J, K, X and the ticks work as on any row; Enter and O open nothing. Its controls work in place.
- **Reading (slice's).** The plan said "its title no stretched ::after". The `::after` stays because it draws the focus ring and the J/K ring, but it takes no pointer, except in selection mode, where a tap anywhere toggles the row. A static row shows the highlight tone only while the keys move it (`data-keyboard`), so a press on its text draws nothing.
- **Static twin.** `data-static` on the `ud-list-row`; the title is `<span class="ud-list-row-title" tabindex="0">`.
- **Visible:** `v510-list-static`.
- **Tests.** `tests/components/list-row.test.tsx`, "A row with nothing to open (list-row-static, Δ-261)" (the span test failed on v5.0.1). `tests/e2e/list-row.spec.ts`, "a static row: no pointer cursor, no hover tone, its control still works (Δ-261)" failed on the old stylesheet (pointer cursor).
- **Kaleb's review, 2026-12-18** (`v510-list-static`): "Looks good but the sélection box overlaps." The control's ring was drawn 2px outside the control, which sits in the row's padding, so in the focus state it crossed the row's edge and the row's own ring. A static row's controls now draw their ring inside (`outline-offset` minus the ring's width), and the row's ring gives way while one of its controls holds the focus (`:has(> .ud-list-row-controls :focus-visible)`). `tests/e2e/list-row.spec.ts`, "a static row: its control's ring stays inside the row, and the row's ring gives way to it (Δ-261)", failed before (two rings; the control's ring 2px past the row). The pictures `A-list-static-light`, `-dark` and `-phone` are taken again.
- **Review, 2026-12-18** (ECH-527, the fix batch, after Kaleb's note above): a row's check had the same overlap. Its 44px box sits 2px from the row's start edge, so its ring, 2px outside it, crossed the row's edge and the row's own ring: in the matrix's focus column, the static row "Open in the peek" with its `ud-checkbox`, and ListRow's check beside it ("With its check" and "Ticked" too). The check now draws its ring inside the box (`.ud-list-row > .ud-list-row-check:not([data-check="custom"]) :focus-visible`), and the row's ring gives way while the check holds the focus, the same rule as the controls but on every row with a check, not only a static one. The task tool's own check keeps its scenario's ring. `tests/e2e/list-row.spec.ts`, "a row's check: its ring stays inside the row, and the row's ring gives way to it (v510-list-static)", failed before (two rings, the check's 2px past the row's edge), for the static row and ListRow's. The list-row matrix baseline is taken again; the pictures `A-list-static-*` show the controls' row only and do not change.
- **Pictures, 2026-12-18** (the second round, `v5-1-0-r2`): `A-list-static-light`, `-dark` and `-phone` are taken again from the matrix's "Nothing to open" rows (operations light and dark at 2400 wide, presentation light at 375, as the first pictures were), each after every showcase face is loaded: the retakes in `9054c83` drew the titles in a fallback face, heavier than Geist. `A-list-static-check-light` and `-phone` are new, at twice their size: the "Focus visible" cells of "Open in the peek", where the check's ring now sits inside the row (at 375 only the static row, since React's row shows its check after a long press).

**Δ-262 · ListRow takes the router's link through `linkAs`.** `PROPOSED` (no visible change) · `list-row-router-link` · ban 17 · moved from round 32.
- **The rule.** `linkAs?: React.ElementType<ListRowLinkProps>` (AnchorHTMLAttributes plus `href` and `ref`) is read only with `href`. It gets every prop of the plain `<a>` title, as DataTable's `linkAs` does. A disabled row keeps a plain `<a>` with no `href`, so no router can move to it. DESIGN.md "The press.".
- **Tests.** `tests/components/list-row.test.tsx`, "ListRow linkAs (list-row-router-link, Δ-262)": `data-router`, `href`, tabindex 0, J moves to the second link, a Ctrl+click ticks nothing. It failed on v5.0.1.

**Δ-263 · A row that cannot be ticked says why.** `PROPOSED` · `row-unselectable-reason`.
- **The rule.** `unselectable="Non payée"` disables the check and describes it by the reason. The reason is `ud-list-row-unselectable`, in the meta's place and tone and first, shown whenever the checks show (Δ-215's rules, mirrored as rules of its own). X, Space, a Shift or Ctrl press on its title, a tap in selection mode and a long press tick nothing and say the reason in the list's polite region; the same reason again is said again. A long press on it does not enter selection mode, and Shift+J/K ranges step over it. Its title opens as any row's. The caller leaves its id out of `useSelection`'s ids, so Ctrl+A, a Shift range and "Select all 312" skip it. `ListRowProps` omits React's own `unselectable` HTML attribute ("on" or "off"), so the prop can be the reason.
- **Reading (slice's).** The reason sits in the meta's place, as GlobalVision's to-buy row puts its reason in its meta line; the question's option a says so. DESIGN.md gives it a bullet of its own, "A row that cannot be ticked.", after "Selection.".
- **Final review.** With `tabStop="check"`, a row whose own check is disabled (it cannot be ticked, or the row is disabled) makes its title the Tab stop, with tabindex 0, and J or K onto it focuses that title: `focusTarget` takes only an enabled check, else the title. A custom check (the task tool's) is unchanged.
- **Visible:** `v510-unselectable` (question; built as option a).
- **Tests.** `tests/components/list-row.test.tsx`, 6 tests (4 failed on v5.0.1; the sixth, "with tabStop='check', J onto it focuses its title, the list's one Tab stop, and Tab comes back to it (Δ-263)", failed before the final review's fix); `tests/component-css.test.mjs` MIRROR; `scripts/test-registry.mjs` SLOTS.

**Δ-264 · A visible select all for a list.** `PROPOSED` · `select-all`.
- **The rule.** `ListRowsSelectAll { selection, words, lang }` is the registry Checkbox with a visible label ("Tout sélectionner" / "Select all"). It is checked when the page is all ticked, mixed when some are, and disabled with no ids. A press ticks the page (`selectPage`), or clears it when all are ticked (`clearPage`). Tailwind only, no `ud-` class; the caller puts it in the list's toolbar. Ctrl or Cmd+A does the same. `ListRowWords.selectAll`.
- **Visible:** `v510-select-all` (question; built as option a).
- **Tests.** `tests/components/list-row.test.tsx`, 3 tests (they failed: no export).
- **Kaleb's answer, 2026-12-18** (`v510-select-all`): "once-ticked", "Shown only once a row is ticked, beside the count", in place of the built option a ("always"). `ListRowsSelectAll` now draws nothing while `selection.count` is 0, so it is never disabled in practice; cleared from the box itself, it stays while it holds the focus and goes when the focus leaves it, so the focus is not lost. The caller puts it beside the count (the workbench example shows "1 sélectionnée" beside it, BulkBar's words). The approval item marks option b as built. `tests/components/list-row.test.tsx`, "shows only once a row is ticked (once-ticked, Kaleb 2026-12-18)" and the updated clear and no-rows tests, failed before (the box always showed). The pictures `A-select-all-light`, `-dark` and `-phone` are taken again.
- **Pictures, 2026-12-18** (the second round, `v5-1-0-r2`): `A-select-all-light`, `-dark` and `-phone` are taken again, each after every showcase face is loaded: the retakes in `e85d961` drew the titles in a fallback face, heavier than Geist.

**Δ-265 · One peek for two lists.** `PROPOSED` · `peek-two-lists` · moved from round 32.
- **The rule.** `usePeek`'s `listId?: string | readonly string[]`: the title is looked up in each list in turn, else in the page. One hook means one history entry: a row of the second list opened while the first's row shows replaces the entry (`peekAddress.open` already replaces), so one Back closes the peek and no `history.back()` races a push. The race came from two hooks.
- **Visible:** `v510-peek-two-lists`, the workbench frame "Two lists, one peek", which uses the frame's own address, so its Back is real.
- **Tests.** `tests/components/peek.test.tsx`, 2 tests. The Escape focus test failed on v5.0.1: with an array `listId` the focus went to a same-valued row in another list. The entry test passed already; `memoryAddress.back()` keeps `entries.length`, so it asserts the entries are `['', 'item=B-1']` and the item is null after Back. `tests/e2e/peek.spec.ts`, "two lists, one peek: switch lists, then Back closes the peek and stays on the page (Δ-265)".
- **Review, 2026-12-18** (ECH-527, the v5.1.0 fix batch): `usePeek` left the peek open on a missing item when the open row left the list, the list kept rows and none of its old neighbours was still in it (`if (moved) step(moved)` had no else), and it never closed an item the list had never held. It now closes in both cases, checked when the list or the item changes; a list still empty, as while it loads, keeps an item from the address until its rows arrive. This amends D-96's line "an empty list closes it". `tests/components/peek.test.tsx`, "an item the list does not hold (usePeek, ECH-527)", 5 tests: "closes when the open row leaves and none of its old neighbours is left", "closes an item that was never in the list" and "closes an item from the address when the rows arrive without it" failed before; the neighbour step and the empty list case passed already. Second review: the check first ran when the item changed too, so after Back or Forward on a page whose server reads the list for the address, the item that came back was closed against the list still in hand, before the list read for it landed, and the close took it out of the entry Back had returned to. It now runs on the first render and when the rows change (the same rows in a new array do not count), never on an item that changes alone; GlobalVision's work orders queue guards the same wait itself (`useCloseUnknownPeek`, its `waiting`). Two tests, "after Back, an item the list in hand does not hold waits for the list read for it" and "after Back, closes the item once the list read for it lands without it", failed before (the item closed at Back). The showcase's job queue opened J-2418 on a desk even when the address's filters left it out, so its peek showed a row the list did not hold, and the first filter change closed it: it now opens the list's first row in that case. `tests/e2e/menus-and-pickers.spec.ts`, "the status filter takes several choices, counts them, and a press on its options never opens a row" (`&status=draft`), failed on the branch's head (the peek closed at once) and with the hook's fix alone (the peek closed at the filter change), and passes with the queue's.

**Δ-266 · EditGrid money columns take three decimals for unit costs; the figure draft and the rounding are shared.** `PROPOSED` · `edit-grid-money-decimals` · moved from round 32 (Δ-258's rest).
- **The cause.** After Δ-258 a money column still showed, rounded and summed at the cent, so a unit cost of 0,035 $ could not be kept. The `number` kind still started from `String(value)`, so 1e-7 started as "1e-7".
- **The rule.** `EditGridColumnMeta.decimals?: 2 | 3` applies to a money column or a computed `format: "money"`, 2 by default. The cell shows `formatMoney(value, lang, currency, decimals)` ("0,035 $"). The field starts with the exact figure and at least that many decimals (`figureDraft`). A typed figure is rounded at them, half away from zero (`roundTo`, decimal-safe: 1,005 to 1,01, 0,0045 to 0,005). The footer adds in units of 10 to the minus `decimals` (`sum(values, decimals)`). `formatMoney` writes exactly `decimals` digits when given one; otherwise it uses the currency's own (2 for CAD), and its formatter cache keys on the options. A number field starts from `figureDraft` too.
- **Changed:** at two decimals a typed figure now rounds half away from zero, where `Math.round(x * 100) / 100` gave 1,00 for 1,005.
- **The phone drawer** starts from the exact figure since Δ-286.
- **Visible:** the edit-grid page's "Unit costs, three decimals" example (`v510-money-3`). Its "Try" is a single click, then the typing: a key replaces the cell's value, while a double-click opens the editor with the caret after "0,035".
- **Tests:** `tests/components/grid-core.test.ts`, "money with three decimals (Δ-266)" (4 tests). `tests/components/edit-grid.test.tsx`, "a money column with decimals: 3 shows 0,035 $, edits from 0,035, commits 0,035 and sums to three decimals (Δ-266)" and "a money column without decimals still rounds a typed figure to the cent (Δ-266)". `tests/e2e/edit-grid.spec.ts` follows the approval's step (a click on Fil's 0,035 $, 0,0045, Enter: 0,005 $). The edit-grid matrix baseline gained the new example's row.

**Δ-267 · CommittedInput: an always-open field that saves on blur or Enter.** `PROPOSED` · `committed-field`.
- **The cause.** Two products wrote the same field: GlobalVision's 13 files marked `DS-GAP: committed-input` (12 for CommittedInput; the apparel size grid's mark is EditGrid's) and the status page's `AdminDashboard.tsx:197`, 14 marks in all. `EditableText` (click to edit) and `EditGrid` commit on blur, but no always-open field did.
- **The rule.** `committed-input`, in `core` with `grid-core.ts` and `edit-core.ts`, installs `CommittedInput` on `Input`. It saves on blur or Enter, never while typing, and only when the value changed. Enter keeps the focus. Escape puts the value back, and passes through when there is nothing to put back. It holds text by default. `kind="number"` or `"money"` reads either language's marks and a "$"; money rounds at `decimals` (2 or 3), and an empty figure saves null. An unreadable figure keeps the typing and says "Entrez un nombre." A promise from `onCommit` makes the field read only, with `aria-busy` and a Spinner at its end that moves nothing. A refusal puts the previous value back and says `refusalReason(error)`, or "La modification n'a pas été enregistrée.", under the field. While the field is not focused it follows the page's value, and it never overwrites what is being typed. Touch keeps its 44px. The words live in `COMMITTED_INPUT_WORDS` (fr, en).
- **Changed:** `grid-core.ts` joined `core`. Wave 5's assertion "grid-core.ts installs with edit-grid, not core" in `scripts/test-registry.mjs` became a comment.
- **Open:** GlobalVision's own `components/ui/committed-input.tsx` is overwritten by a `core` install. GlobalVision adopts the part (D-116) or renames its own before updating.
- **Visible:** `v510-committed-input`.
- **Tests:** `tests/components/committed-input.test.tsx` (12 tests), `tests/e2e/committed-input.spec.ts` (2 tests; the spinner test stops the page's clock while it measures, since the save takes 400ms, review fix `5c6723a`), and slice B's checks in `scripts/test-registry.mjs`.

**Δ-268 · DataTable marks the row its Peek shows: `currentRow`.** `PROPOSED` · `data-table-current-row` · moved from round 32.
- **The cause.** `ListRow` has `current`, and Δ-218 frames the row a peek shows, but DataTable could do neither (the status page's "DS gaps" 6).
- **The rule.** `currentRow?: string | null` takes a `getRowId` id. That row's title gets `aria-current="true"`. Its `<tr>` gets `data-current` and keeps `--interactive-hover` over the sticky columns' fill, while a ticked row keeps its selected fill. In forced colours a `Highlight` outline sits inside the row at the focus-ring width; each sticky cell also draws one, clipped at its sides, because a sticky cell paints over the row's outline. In the phone list the ListRow `mobile(row)` returns is cloned with `current`. Only the two rows the mark moves between draw again.
- **Final review:** only a ListRow is cloned (`node.type === ListRow`); any other node `mobile` returns (a wrapper, a Fragment, a row component of the page's own) is left as it is, with no React warning, and passes `current` itself.
- **Visible:** the data-table page's "Current row, the peek's" example (`v510-table-current`).
- **Tests:** `tests/components/data-table.test.tsx`, "currentRow marks the open row's title aria-current and its row data-current, on the desk and in the phone list (data-table-current-row, Δ-268)" "currentRow leaves a ListRow the page marked itself alone, and marks nothing without a row (Δ-268)", and "currentRow clones only a ListRow: a wrapped mobile row is left alone with no React warning, and passes current itself (Δ-268)", which failed before the final review's fix (React's warning on a Fragment).

**Δ-269 · A Board without `onMove` is read-only.** `PROPOSED` · `board-read-only` · moved from round 32.
- **The cause.** A Board with no `onMove` still lifted its cards, read the move instructions and listed moves that did nothing (GlobalVision gv item 13; Kaleb chose a view-only board, gv Questions 1).
- **The rule.** `readOnly?: boolean` defaults to `onMove === undefined` and wins over `onMove`. On a read-only board the root carries `data-read-only`. Space, S, a held pointer and a drag lift nothing: Space is the title's own, so a button title opens. Shift+F10 opens nothing on a card with no items. The card menu leaves out "Déplacer vers…", "En haut de la colonne" and "En bas de la colonne", and the "•••" goes when nothing is left in it. The instruction becomes `instructionsReadOnly`: "Flèches pour parcourir, Entrée pour ouvrir." in French, "Arrows to move around, Enter to open." in English. The arrows, J, K, Home, End, Enter, O, A and `onOpen` work. A locked card keeps its lock. The board adds no non-passive touch listener. The CSS gives `.ud-board[data-read-only] .ud-board-card` the platform's long-press callout back.
- **Changed:** a board with no `onMove` no longer lifts cards. The workbench examples pass a no-op `onMove` to keep showing the lift.
- **Visible:** the board page's "Read-only" example (`v510-board-read-only`); the board matrix gained its row.
- **Tests:** `tests/components/board.test.tsx`, "A read-only board (board-read-only, Δ-269)" (3 tests); the English words test now passes `onMove`. `tests/e2e/board.spec.ts`, "a read-only board: a held pointer starts no drag and the cards open (Δ-269)".

**Δ-270 · Autocomplete: a free text with suggestions fetched as one types.** `PROPOSED` · `autocomplete`.
- **The cause.** GlobalVision kept three Radix-popover inputs (an address, a map place, an entity), and Combobox only picks from a known list.
- **The rule.** The text is the value and a suggestion only fills it (`onPick` says which). It asks 150ms after the last key from 2 characters, aborts each older request and shows only the newest text's suggestions, in the server's order (Base UI's filtering off). Nothing is highlighted until the arrows move, so Enter keeps the text and submits the form. The wait and the failure show in the list; the failure is said politely, and "Réessayer" is a row the arrows reach. It uses the Combobox's surface and options, is non-modal and anchored on a phone too, and inside a Dialog the first Escape closes the list only. No static twin. Its runner is `autocomplete-core.ts`; `dispose()` forgets the text, so a StrictMode remount asks again (found while taking the pictures, fixed test first in `d66b9bd`). Two props beyond the plan's: `container` and `defaultOpen`, for the workbench frames. On the merge its rows took the press class in their own file (`513686f`), so the press checker, which reads one file at a time, sees it.
- **Reading (slice's).** DESIGN.md "Choosing a select" says more than the plan's one sentence: the 150ms, "Recherche...", Enter keeping the text and the anchor on a phone.
- **Final review:** Review Focus 2's last clause has its component test: "ru" shows its suggestions, then "rue" with a suggest that rejects shows only the retry row and no suggestion. It passed on the component as built, and fails when a failure keeps the older text's suggestions.
- **Visible:** `v510-autocomplete`.
- **Tests:** `tests/components/autocomplete-core.test.ts` (7), `tests/components/autocomplete.test.tsx` (6, with "a newer text whose request fails shows only the retry row, never the older text's suggestions (Δ-270)"), `tests/e2e/autocomplete.spec.ts`, "Autocomplete in a Dialog at 375: the list stays inside the dialog, arrows and Enter pick (Δ-270)", and `scripts/test-registry.mjs`.

**Δ-271 · Picker options and ChoiceGroup rows take a second line or a detail.** `PROPOSED` · `option-detail`.
- **The rule.** Picker: `description` describes the option through `aria-describedby`, sits outside the name and grows the row to 48 (D-78). `detail` is quiet tabular figures at the end, read in the name in one `sr-only` box ("Purolator, 2 j"). A string description also matches the search. ChoiceGroup rows: `description` sits under the label, past the mark (`ps-7`, which is 1rem plus `--space-3`), describes the radio, and keeps the disabled colour on an unavailable row. Buttons and swatches ignore it. Static `ud-choice-description` with id `<id|name|ud-choice>-description-<index>`, the same bytes in Python.
- **Open (review):** a static rows group with neither `id` nor `name` falls back to `ud-choice-description-<index>`, as its note's id already does, so two such groups on one page would share ids: a rows group with descriptions takes an `id` or a `name`. The approval page's `DS-GAP: option rows with a second line` (`showcase/src/approvals/ApprovalsPage.tsx`) can go now that rows take a description.
- **Visible:** `v510-option-detail`; the ChoiceGroup matrix's rows each gained a description, and its baseline was taken again (`65cf4a7`).
- **Tests:** `tests/components/menus-and-pickers.test.tsx` and `tests/components/choice-group.test.tsx` (`-t "Δ-271"`), `tests/component-css.test.mjs` (Δ-271), the shared case in `py/tests/cases.json`, and the e2e "a Picker option with a description is at least 48px high (Δ-271)".

**Δ-272 · MenuLinkItem: a menu item that is a router link.** `PROPOSED` (no visible change) · `menu-link-item` · ban 17.
- **The rule.** Base UI's `Menu.LinkItem` with MenuItem's look (icon, description, shortcut; `data-slot="menu-link-item"`); a router's link goes through `render`. `closeOnClick` defaults to true, because a router that changes the page without a reload would leave the menu open. A plain `href` is only for a page outside the app. DESIGN.md "Menus and pickers", "Links.".
- **Open (review):** the menu page's stand-in router link replaces the `onClick` Base UI merges in, so on that page following "Ouvrir" leaves the menu open; a real `next/link` calls it. The fix: the stand-in calls `props.onClick` first.
- **Tests:** `tests/components/menus-and-pickers.test.tsx` (`-t "Δ-272"`): the arrows reach it, Enter follows it and closes the menu; with `closeOnClick` false the test fails.

**Δ-273 · A command item in another language says so with `lang`.** `PROPOSED` (no visible change) · `command-item-lang` · WCAG 3.1.2 · moved from round 32.
- **The rule.** `CommandItem.lang` goes on the label and on the description when it shows the item's description; a disabled item's reason is the menu's own words and keeps the menu's language. DESIGN.md "Command menu".
- **Open (review):** a sub-list's heading and chip show the parent item's label without its `lang`.
- **Tests:** `tests/components/command-menu.test.tsx` (`-t "Δ-273"`).

**Δ-274 · A server-safe appearance script, and one provider for the whole app.** `PROPOSED` (no visible change) · `appearance-script-client` (moved from round 32), `appearance-provider`.
- **The cause.** `appearanceScript` lived in `use-appearance.ts`, a "use client" module, so a Next.js server root layout could not import it. Each product also held the setting in a context of its own (XKEYSCORE's local copy).
- **The rule.** `appearance-script.tsx` has no "use client" and imports no registry module. It holds `appearanceScript(storageKey, { defaultTheme, defaultDensity })` (signature unchanged), `<AppearanceScript storageKey defaultTheme defaultDensity nonce />` (a `<script data-slot="appearance-script">`), `APPEARANCE_STORAGE_KEY`, the guards and the types. `use-appearance.ts` imports and re-exports them, so old imports keep working, and the `use-appearance` item installs both files. `appearance-provider` (in `core`) calls `useAppearance(options)` once and gives the result through a context. `useAppearanceContext()` reads it and throws "useAppearanceContext needs an AppearanceProvider above it" when no provider is above.
- **Tests:** `tests/components/nav-and-appearance.test.tsx`, "appearance-script and AppearanceProvider (appearance-script-client, appearance-provider, Δ-274)", 5 tests; they failed before, the modules did not exist. `scripts/test-registry.mjs` checks: no "use client", no client import, the inline script, the provider's client boundary and error text, and the files installed. The workbench page is `appearance-provider`.

**Δ-275 · NavItem holds its count's room while it loads.** `PROPOSED` · `nav-count-loading` · keeps D-58 and D-72.
- **The rule.** `countLoading` draws, in the Counter's place, a span Skeleton `data-slot="nav-item-count-loading"`: `aria-hidden`, a `--counter-height` square at `--badge-radius`, in the Counter's own fill (`--tone-neutral-surface`; the Skeleton's muted fill disappeared on the sidebar surface in light). It wins over `count` while true. `countProps` (the Counter's props but `count` and `max`, plus `data-*`) reach the Counter and the placeholder. In the rail the placeholder is hidden, since it has no name to keep; the rail Tooltip shows no count while it loads. `nav-item` installs `skeleton`.
- **Visible:** `v510-nav-count`.
- **Tests:** `tests/components/nav-and-appearance.test.tsx`, "NavItem count while it loads (nav-count-loading, Δ-275)": 4 tests. Three failed before; the axe test passed before and stays as a guard. `scripts/test-registry.mjs` checks too.
- **Press test, 2026-12-18** (ECH-527, the v5.1.0 fix batch): `tests/e2e/press.spec.ts`, "nav-item, operations-light: not-allowed and no press when disabled", failed on `1bee2dc` and after: "a disabled control changed 436 pixels on a press", on a disabled "Commandes". The test has no baseline: it compares the shot before the press with the one during it. The disabled NavItem draws the same; the 436 pixels are its label's text, drawn with grey antialiasing in one shot and LCD in the other. The workbench page's block "The count while it loads", added with this record (`56ebe18`), pulses its placeholder for ever, and while it runs Chrome redraws the matrix's text that way between the two shots: with that block's animation stopped the change is gone (pausing it is not enough). The test now stops every animation in the page's blocks, which hold no cell it presses; what it presses and measures is unchanged, and the block itself still pulses on the page. The intended change stands, nothing in NavItem moves.

**Δ-276 · Fold, a section that folds with its own buttons.** `PROPOSED` · `fold-with-actions`.
- **The cause.** A Disclosure's `<summary>` is one control and cannot hold buttons, so GlobalVision built the header twice by hand (a garment line with Dupliquer and Retirer; a project group with Détails and its progress).
- **The rule.** `Fold` (in `core`) is a `<section>` named by its title. Its heading (h3; `headingLevel` 2 to 6) is in the display face at `--text-h3` and `--fw-heading`, as Card, Dialog and Sheet titles are, and holds the toggle, a button with `aria-expanded` and `aria-controls` that takes the heading's font: a chevron that turns on `--motion-duration-fast`, then the title. `meta` follows, quiet, outside the toggle. `actions` sit beside it, never inside; they are ghost or secondary, never the accent. The body is hidden while folded. Open by default; `defaultOpen`, or `open` and `onOpenChange` (controlled, a press calls `onOpenChange` and changes nothing on its own). The toggle has hover, pressed and focus-ring states and is at least `--touch-target-min` high. No static twin.
- **Visible:** `v510-fold`.
- **Tests:** `tests/components/fold.test.tsx`, 6 tests (failed before: no module). "the heading is in the display face, as Card, Dialog and Sheet titles are, and the toggle inherits it (Δ-276)" also failed before the final review's fix, when the presentation title showed in the body face. `scripts/test-registry.mjs` checks too.

**Δ-277 · Presence: D-113's terms.** `PROPOSED` · `presence` · amends D-64 under D-113.
- **The terms.** `Presence` (installed by name) draws who else is viewing a record; the page brings `people` from its live feed. The stack is up to `max` (3) `sm` Avatars overlapping, then a "+n" tag (a tag, never a pill). The dot is an 8px `--tone-success-solid` dot, for a row's meta. The avatars are hidden, and the whole is one `role="img"` element named by one sentence ("Aussi sur cette fiche : Jules, Maya, Léa et 2 autres"; "Also on this record: ..."). It is a Tab stop, with a Tooltip that says the same sentence on hover and on keyboard focus and describes nothing. Nobody renders nothing, the first entry for an id wins, and there is never a "+0". French keeps a no-break space before the colon and between a count and its noun. `PRESENCE_WORDS` and `words` cover the language.
- **In a ListRow's meta** the dot takes `tabIndex={-1}`: the list keeps its one Tab stop, the row's title, whose description (the meta) carries the sentence. The dot sits over the title's stretched press (`relative z-[1]`), as the row's controls do, so a mouse's hover opens its Tooltip; on touch and in selection mode a tap goes through to the row (review fix `ff61298`).
- **Reading (slice's).** The spec page shows it in `AppShellHeader`'s actions, beside "Copier le lien" and the "•••", where a record's actions live; the plan said "in a RecordHeader". The "+n" tag is muted at 11px and 600, not the Counter's neutral tone; option a's pictures show it.
- **Visible:** `v510-presence` (question; option a built; options b and c not built).
- **Tests:** `tests/components/presence.test.tsx`, 6 tests (failed before: no module). `tests/e2e/shell-and-record.spec.ts`, "presence: the tooltip opens on keyboard focus and the stack fits a record header at 375 (Δ-277)", and a step on "In a row's meta": the dot is on top at its centre, its hover opens the Tooltip, Tab from the row's title leaves the list without landing on a dot. `scripts/test-registry.mjs` checks too.

**Δ-278 · A confirm's refusal carries its causes and a way forward.** `PROPOSED` · `confirm-refusal-actions`.
- **The rule.** `ConfirmDialog` takes `refusal?: (refusal: ConfirmRefusal) => React.ReactNode`, where `ConfirmRefusal` is `{ error: unknown; retry: () => void; close: () => void }` and is exported. The dialog keeps the value as thrown, and the Alert under the failure title draws what `refusal` returns in place of the message line. `retry` focuses the confirm button and runs the confirm again (with the same hold, D-40); `close` asks the dialog to close as Cancel does.
- **Reading (slice's).** A `refusal` that returns `undefined` or `null` keeps the message line, so a renderer can handle only the errors it knows. Without `refusal` nothing changes.
- **Final review:** a `refusal` that draws nothing keeps the message line: `false`, `true`, `null`, `undefined`, a blank string or an empty list (picker.tsx's `hasText` rule), so `({ error }) => error instanceof ChangedSince && <...>` keeps it for an error it does not know.
- **Open (review):** the page is `lang="en"`, so the dialog's own words read "The action failed" and "Cancel" beside the French examples, as "Open, refused" already did.
- **Where:** DESIGN.md "Confirm, last.". The workbench page's Live "Passer la commande" throws a `ChangedSince` error when "The server refuses" is ticked; the examples "Open, refused with its cause" and "Phone, refused with its cause".
- **Visible:** `v510-confirm-refusal`.
- **Tests:** `tests/components/toast-and-confirm.test.tsx`, "A refusal with its causes and actions (confirm-refusal-actions, Δ-278)": 5 tests, 3 of which failed before; the fifth, "a refusal that draws nothing a condition gives keeps the message line: false, true, a blank string (Δ-278)", failed before the final review's fix. `tests/e2e/overlays-slice3.spec.ts`; `tests/e2e/workbench-coverage.spec.ts` (axe in every frame).

**Δ-279 · Why an undo failed, in the caller's words.** `PROPOSED` · `undo-result-words` · moved from round 32.
- **The rule.** `toast.undo(title, onUndo, { reason })` in `toaster.tsx` and `udStatic.toast.undo(..., { reason })` in `js/static/toast.ts`. The undo record keeps `reason`. A failed undo or a failed redo shows `reason(error)` under "Impossible d'annuler" when it returns words, otherwise the change's title. A reason that throws, or returns `undefined` or "", keeps the title, so the raw error message never shows. "Annulé" stays the success word (D-77).
- **Where:** DESIGN.md "Toasts and undo", the "Undo." bullet; the toaster page's Live "Undo that fails, with its reason" and the example "Undo failed, with its reason"; the static API summary in `js/static/index.ts`.
- **Visible:** `v510-undo-reason`.
- **Tests:** `tests/components/toast-and-confirm.test.tsx`: 3 tests named with Δ-279 (2 failed before). `tests/static-build.test.mjs`: "Toast undo: a failed undo says the caller's reason (Δ-279)" (failed before).

**Δ-280 · Radix out of the showcase.** `PROPOSED` (no visible change) · housekeeping.
- **The change.** The eight `@radix-ui/*` dev dependencies are uninstalled. The frozen v4.3.0 copies (`showcase/src/workbench/v4/`, Δ-221) and `overlay-compare.tsx` are gone, with the compare blocks of the checkbox, slider, switch, tabs, task-check, dialog, sheet, select, tooltip and confirm-dialog pages. The six v4 overlay keyframes leave `css/registry.css`.
- **The foreign host.** `?fixture=overlay-nesting&host=foreign` is the fixture's own `ForeignDialog`, a `<div role="dialog" aria-modal="true">` in its own portal on `<body>`. It does what a stock modal does, as Radix's did: the focus goes to its first control and stays inside (Tab wraps; a focus that lands outside comes back), Escape closes it from the document's capture phase unless something inside already prevented that Escape, a backdrop press closes it, the page under it does not scroll, and the focus goes back to its trigger. `findHostElement` keys on the dialog role, so nothing in `use-overlay.tsx` changes.
- **The keyframes.** A read-only check found no user in the products (GlobalVision, Boutique, UDesign Pages, the status page, XKEYSCORE). UDesign Pages' copies of v5.0.0's `tokens.css` and `tokens-functional.css` define them and use none.
- **The restyle traces** measure the v5 part from each page's own trigger ("Open dialog", "Open sheet", the first "Garment size" select, the "About this order" tooltip). AS_BUILT stays (2800, 2750, 11,500, 30). The v4 comparison and D-110's option b check (the gutter on `<html>`, no more than v4.3.0) went with the copies. The engines legs probe `.wb-main`.
- **Tests:** `scripts/test-registry.mjs`: `package.json` names no `@radix-ui/*` package; no file under registry, showcase/src, examples, tests, scripts or js imports one; the v4 folder and `overlay-compare.tsx` do not exist; no v4 overlay keyframe is left. It failed before the change. The `asChild` check now allows only the codemod's fixtures. `tests/e2e/overlay-nesting-*.spec.ts` with `foreign`.

**Δ-281 · A filter field the server reads with one value and no "is not" is `single`: one value, "est" as plain text.** `PROPOSED` · `filter-chip-single` · reads with D-90.
- **The gap.** GlobalVision, 3 marks (`components/shop/supply/to-buy-filters.tsx:49`, `orders-filters.tsx:47`, `receiving-view.tsx:120`): a server-backed list that cannot take several values or negate. `FilterChip` always drew the operator menu and a multiple Picker.
- **The rule.** `FilterBarField.single`. The chip's operator is `<span data-slot="filter-chip-op" data-fixed>est</span>`, plain text that looks like an operator at rest, with no hover and no press (`.ud-filter-chip-op[data-fixed] { pointer-events: none; }`), so every chip still reads field, operator, value. Its value Picker takes one value and closes on the choice. "+ Filtre" adds the field with one choice, and the phone drawer's row says "est" as text. `readViewState({ fields })` reads a single field's address as its first value and "is" (`status=!paye,non-paye` reads "is paye"), as the plan says; dropping such a filter would be the other reading.
- **Final review:** `useFilterBar` fits each single field's value before it builds the chips, with `fitField` (now exported from `view-state.ts`, the one `readViewState` uses), so a value handed "is not" or several values shows, counts and writes as its first value and "est". The bar writes only on a change; a page that applies a link itself reads it with `readViewState`, which fits it the same way.
- **Visible:** `?component=filter-bar&quadrants=1`, the example "A single field" (question `v510-filter-single`; built as option a).
- **Kaleb's answer, 2026-12-18** (`v510-filter-single`): "English everywhere: is, is not". The operator stays as plain text on a single field (option a's shape), and every operator is the same English word in every language: `FILTER_BAR_WORDS.fr.is` is "is" and `.isNot` "is not", and the Python `filter_bar` WORDS and the static catalog follow, so a French chip reads "Paiement is Non payé" and "Méthode is not DTF". The field, the values and the labels, including the operator's accessible name ("Opérateur du filtre Statut: is"), stay in the page's language. Where this record says "est" above, read "is". `tests/components/filter-bar.test.tsx` ("speaks French by default" and the 3 single-field tests that read the operator) and `tests/static-build.test.mjs` ("Filter bar: the markup is the chip's four segments...") failed before the change. The pictures `F-filter-single-light` and `-phone` are taken again, and in review `v510-static-filter`'s `F-static-filter-light` and `-phone`, which still showed "est" in both chips.
- **The words are marked English** (2026-12-18, after Kaleb's answer): on a French page every element that shows an operator word carries `lang="en"`, so a screen reader says "is" and "is not" in English. The language travels with the words, as the optional member `FilterBarWords.operatorLang` ("en" in French, none in English): React's chip puts it on the fixed word, on a `<span>` round the trigger's word and on the menu's two choices, and the drawer on its fixed word and its select's two options; `dist/ud-static.js` and the Python `filter_bar` put it on the two options and the fixed word, and the static catalog's two filter rows follow. The names around the words stay in the page's language and carry no `lang`: the trigger's accessible name stays one French string ("Opérateur du filtre Statut: is"), so a screen reader that reads that name, not the word inside it, says it with the page's voice; one name cannot carry two languages. A caller that passes its own operator words in the page's language passes `operatorLang: undefined`. An English page marks nothing. `tests/components/filter-bar.test.tsx` ("the operator words are marked English on a French page", 3 of its 4 tests), `tests/static-build.test.mjs` ("on a French row the operator words carry lang=en") and `py/tests/test_udstatic.py` (`FilterBar.test_french_operator_words_are_marked_english`) failed before the change; "an English page marks nothing" and `FilterBar.test_english_row_marks_nothing` passed before and after, as guards.
- **Tests:** `tests/components/filter-bar.test.tsx`, "a single field (filter-chip-single, Δ-281)" (5 tests; the fifth, "a single field handed is-not and several values shows and writes its first value and est (Δ-281)", failed before the final review's fix); `tests/components/view-state.test.ts`, "readViewState keeps a single field's first value and is (filter-chip-single, Δ-281)"; `tests/component-css.test.mjs`, "a single field's operator is text: no hover, no press, no hand (filter-chip-single, Δ-281)". All failed before the change.

**Δ-282 · A static filter row: chips of native selects and "+ Filtre".** `PROPOSED` · `static-filter-bar` · reads with Δ-153 (`ud-filter-chip`).
- **The gap.** Gatts (`app.css:55`, `index.html:100`) and Parquet (`parquet_tool/workbench.py:104`, `workbench_css.py:91`) each built the same row from native selects. `ud-filter-chip` existed, but nothing static added a filter.
- **The rule.** `ud-filter-bar` (`role="group"`, "Filtres") wraps and holds `ud-filter-chip`s whose operator and value are native selects, one value per chip (a single field says "est" as text, Δ-281), then `ud-filter-add`, "+ Filtre" as a native select in the ghost button's look (height, corners, ink, weight, padding, hover and press; 16px text under 768px). `dist/ud-static.js` sends a bubbling `ud-filter-add` `{ field }` from the row on a choice in the list or on Enter, never on the arrow keys of the closed select, which Chromium on Windows turns into one change per key (on a Mac the arrows open the list, so a choice there adds at once); leaving the select puts "+ Filtre" back. A chip's remove sends a cancelable `ud-filter-remove` `{ field }`, then removes the chip and focuses "+ Filtre". The page applies the filters itself. The words are `FILTER_BAR_WORDS`, moved to `view-state.ts` so both twins say the same. `udStatic.markup.filterBar`, `filterChip` and `filterAdd`, and Python `filter_bar`, `filter_chip` and `filter_add`, write the same bytes (8 shared cases).
- **Open (review):** under 768px the chip's selects go to 16px, while its field label and a single field's "est" keep the chip's smaller size, so one static chip mixes sizes. The Mac branch (the arrows open the list) has no test yet; the real-key test runs in Chromium on Windows.
- **Fix (final review):** a field the arrows showed was a dead end for the mouse: the list fires no change for the choice already shown, so picking that field in it added nothing. Opening the list (a press, Alt+Down, Space or F4) now puts "+ Filtre" back first, so the pick adds it. `tests/e2e/static-twins.spec.ts`, "+ Filtre: a field the arrows showed, then picked in the list opened by the mouse or Alt+Down, is added (Δ-282)" (failed before, on the press and then on Alt+Down; real keys in Chromium's own list).
- **Visible:** the static rows of `?component=filter-bar&quadrants=1` and the "Filtrer les commandes" section of `examples/static-catalog.html` (`v510-static-filter`).
- **Tests:** `tests/static-build.test.mjs`: "Filter bar: the markup is the chip's four segments, native selects, and + Filtre first", "Filter bar: + Filtre adds by a choice or Enter, never by arrows on the closed select, and a chip's remove can be cancelled", "the catalog's filter row is the markup udStatic.markup.filterBar writes", "the static filter bar's words are FILTER_BAR_WORDS". `tests/component-css.test.mjs`: "the static filter row: it wraps, + Filtre looks like the ghost button, the chip's selects have no arrow". `tests/e2e/static-twins.spec.ts`: "the static filter row wraps at 375 and its add select looks like the ghost button (Δ-282)", and "+ Filtre adds nothing on the arrow keys of the closed select, adds on Enter or a choice, and a removed chip gives its field back (Δ-282)" (real keys in Chromium).

**Δ-283 · A code block and inline code, React and static.** `PROPOSED` · `code-block`.
- **The gap.** Gatts marked it twice (`app.css:149`, `index.html:308`); GlobalVision (`components/settings-dialog.tsx`, `components/parcels/parcel-detail-dialog.tsx`) and UDesign Pages (`public/4b9e2a1c-.../index.html:282`) show code in local `<pre>`. DESIGN.md "Typography" named the mono face for codes but shipped no block.
- **The rule.** `CodeBlock` (`code-block`, in `core`, installs `copy-button`) shows the code exactly as written, every space and tab, in `--font-data` at `--text-sm` in `--foreground` on `--muted`, with `--space-3` inside and `--radius` corners. A long line scrolls inside a `<pre>` that is in the Tab order, with its focus ring inside its edge (`interactive.focus` holds 3:1 on `role.muted` in every profile), and the page never scrolls sideways. `wrap` (`data-wrap`) wraps the lines. `label` names the block as a region. A ghost `CopyButton` in the top end corner, beside the code, copies it exactly. `Code` is `<code class="ud-code">`, a step smaller than its sentence (0.875em). Both React parts wear the static classes. The static copy carries the code in `data-ud-copy` and the `<code>`'s id in `data-ud-copy-from`, because copy-core's `textOf` trims; the cost is the code twice in the HTML. `udStatic.markup.codeBlock` and Python `code_block` write the same bytes (3 shared cases).
- **Visible:** `?component=code-block&quadrants=1` and the catalog's "Installer le script" (`v510-code-block`).
- **Tests:** `tests/components/code-block.test.tsx` (7 tests); `tests/static-build.test.mjs`: "Code block: the code exactly as written in a scroll box a keyboard reaches, and its copy" and "the catalog's code block is the markup udStatic.markup.codeBlock writes"; `tests/component-css.test.mjs`: "the code block: the data face on --muted, ..."; `tests/contrast.test.mjs`: "the code block's ink and its inner focus ring read on --muted"; `tests/e2e/static-twins.spec.ts`: "the static code block scrolls in its own box from the keyboard, fits 375, and copies the code exactly (Δ-283)" and "CodeBlock and its static twin draw alike in every quadrant, and axe finds nothing (Δ-283)"; `scripts/test-registry.mjs`: the slice's checks.

**Δ-284 · MetricCard has a static twin, `ud-metric-card`, on one core.** `PROPOSED` · `static-metric-card` · reads with D-71 and Δ-146.
- **The gap.** Parquet (`parquet_tool/workbench_css.py:110`) drew its own metric card.
- **The rule.** `metric-core.ts` (no React; installs beside `metric-card` and in `core`) holds `MetricTone`, `MetricTrend`, `MetricLanguage`, `METRIC_TREND_WORDS` and `METRIC_DEFAULT_TREND`; MetricCard re-exports them. `ud-metric-card` on `ud-card` uses MetricCard's sizes: `ud-metric-card-label` 14/20 at 500 in the quiet text; `ud-metric-card-value` 24/32 at 600 in `--font-numeric` with `--font-numeric-variant`; then `ud-metric-card-change` and `ud-metric-card-detail` on one line that wraps. The change carries `data-tone` (its metric foreground) and `data-trend` (by default the tone's), lucide's arrow-up, arrow-down or minus as inline SVG with `aria-hidden`, and `ud-metric-card-trend`, the direction word only a screen reader hears. The card carries no tone (D-71). `udStatic.markup.metricCard` and Python `metric_card` write the same bytes (5 shared cases).
- **Visible:** the static rows of `?component=metric-card&quadrants=1` and the catalog's "La semaine en chiffres" (`v510-static-metric`).
- **Tests:** `tests/static-build.test.mjs`: "Metric card: the static twin writes the label, the figure, the arrow, the hidden direction word and the tone (static-metric-card, Δ-284)" and "the catalog's metric cards are the markup udStatic.markup.metricCard writes"; `tests/component-css.test.mjs`: "the static metric card: MetricCard's sizes on ud-card, ..."; `tests/e2e/static-twins.spec.ts`: "the static metric card matches MetricCard's figure size, change colour and arrow at 375 and 1280 (Δ-284)" (computed styles and positions are equal in every quadrant), and "the code-block and metric-card pages pass axe in every quadrant and never scroll sideways at 375"; `scripts/test-registry.mjs`: the French words check now reads `metric-core.ts`.

**Δ-285 · The registry lint lives in the repository, and validate runs it.** `PROPOSED` (no visible change) · `registry-lint`, the rest (moved from round 32; Kaleb, 2026-12-17: "Add ESLint, fix the 88 (Recommended)").
- **The change.** `eslint.config.mjs` runs the rules eslint-config-next 16 runs on a product's copies, the React Compiler rules and typescript-eslint's recommended set, over `registry/`; `npm run lint:registry` runs it, and `npm run validate` runs that after the registry type check. ESLint and its plugins are dev dependencies; nothing installed by a product changes.
- **The findings.** On the merged v5.1.0 code: 90 (85 errors, 5 warnings): 45 `refs`, 12 `preserve-manual-memoization`, 9 `immutability`, 8 `set-state-in-effect`, 8 `no-explicit-any`, 2 `purity`, 1 `use-memo`, 1 `incompatible-library`, 1 `exhaustive-deps`, 1 `no-unused-vars` and 2 unused disable comments. After: none, across 103 files.
- **The rule.** A finding that only a behaviour change would clear stays, disabled on its line with the reason written there: `set-state-in-effect` where a value can be read only in the browser or one commit later (`bulk-bar.tsx:136`, `command-menu.tsx:316`, `peek.tsx:253`, `:321`, `:337`, `toaster.tsx:608`); `no-explicit-any` for TanStack's column value type and a column's row (`data-table.tsx:112`, `edit-grid.tsx:132`, `:135`, `:166`; with `unknown`, a list of typed columns does not compile); `incompatible-library` for TanStack Virtual (`data-table.tsx:516`); `exhaustive-deps` where `leafColumns` redraws the rows when a column shows or hides (`data-table.tsx:686`); `preserve-manual-memoization` around the edit grid's groups memo; `use-memo` on the variable list of merged refs (`use-overlay.tsx:76`); `refs` where a handler writes a draft and reads it back in the same call (`use-view-state.ts:179-190`).
- **Tests:** `npm run lint:registry`, 0 errors and 0 warnings; `npm test` and the registry type check pass on the change; the slice's e2e (16 specs with their legs) passed but for the edit grid's matrix baseline, which D-118 moved.

**Δ-286 · The edit grid's phone drawer opens the exact figure: EditableText's `editValue`.** `PROPOSED` · `edit-grid-money-decimals`, the drawer (moved from round 32's Δ-258).
- **The cause.** Δ-258 started the desk's money field with the exact figure, but the phone drawer's `EditableText` has one `value` for what it shows and what its field starts with, so a stored 0,035 in a two-decimal column opened as "0,04 $", the currency sign included, and a figure field started with its sign ("5,85 $"). The fix needed a new prop, so v5.0.1's review moved it here; no task of the plan carried it, so release prep built it.
- **The rule.** `EditableText.editValue?: string` is the text the field starts with when it differs from the one shown. An edit left as it started saves nothing and runs no `validate`; a change reaches `onCommit(next, previous)` with `editValue` as `previous`, so an undo sends that text back; a refusal puts back the text shown, never `editValue`. Without it nothing changes. The edit grid's drawer passes the field's draft (`draftOf`, Δ-258 and Δ-266's `figureDraft`) for a number or money field: "0,035" under "0,04 $", "5,85" under "5,85 $", "0,0000001" for 1e-7.
- **Visible:** on a phone, a figure's field in the edit grid's drawer starts with the plain exact figure (`v510-drawer-figure`).
- **Tests:** `tests/components/editable-text.test.tsx`, "EditableText: editValue, the field's starting text (Δ-286)", 3 tests; `tests/components/edit-grid.test.tsx`, "money: the drawer's field starts with the exact figure while the drawer shows the rounded one (Δ-286)". All 4 failed before the change. "money: an untouched field in the drawer saves nothing (Δ-258)" still passes.

The next derived ID is Δ-287.

## Round 34 - 2026-12-19 (v5.2.0 polish)

**Numbers:** round 33 ends at Δ-286 (its last line names Δ-287 next) and the last decision is D-119, so this round's derived entries are Δ-287 to Δ-321, in the slices' merge order (slice 4, slice 1, slice 2, slice 3), each slice's in the order of its approval items. It holds no new D- decision.

**Evidence:** the v5.2.0 review's findings, `docs/research/2026-12-components/v5.2.0-review/live-findings.md` (P-01 to P-25, from live shots of the ops pages and the workbench) and `project-findings.md` (Q-01 to Q-16, from the projects gallery, Kaleb's notes and every tool's `DS-GAP` marks); the plan `docs/superpowers/plans/2026-12-19-v5.2.0-polish-build.md` (ECH-527), built overnight by four slices from `db761fc` on Kaleb's order of 2026-12-18 ("I review, build, you approve in the morning (Recommended)"); each slice's records, `docs/research/2026-12-components/v5.2.0/s1-records.md` to `s4-records.md`, which hold the full readings, the tests and the baselines each slice took again.

**Status:** Δ-299 (the ink checkbox) is `APPROVED`: Kaleb approved it in chat on 2026-12-19 ("Ok for ticked checkboxes"). Every other entry stays `PROPOSED` until Kaleb answers the approval list (`approvals/v5-2-0.json`, `?approve=v5-2-0`), where each visible change is an item whose recommended option is what was built; undoing one is one revert. Nothing here is released.

**The lead's readings:** the slices merged in the plan's order (`285b06a` slice 4, `e43f70a` slice 2 with `f82452c`, `3fa615a` slice 1, then slice 3), each text conflict two slices adding their own lines, both kept. Where a slice's finding fell in another slice's file, the slice wrote it in its records and the lead built it after the merges, test first, one commit each: P-10's cost page inset and the edit grid's phone "•••" (`d7bcc73`, under D-118's 70px stacked row and ban 29; `836172c` keeps the "•••" a 44px box with a 6px negative margin above and below, since the pages spec measures every control's own box at 375, ban 20), P-22's wiring in the job queue (`44a0aac`, Δ-308), NavItem's loading count (`e6c48e4`, Δ-307), the presence page's record header (`a58832d`, Δ-312), and slice 1's P-14 room in the job queue kept beside slice 3's inset and count (`d3538c1`, tests only: the merge kept both). Out of v5.2.0, as the plan says: P-25 (the search field's weight would change the approved 3:1 field border; left for Kaleb), the Autocomplete footer slot and the refusal's busy words (GlobalVision's alone, contained, D-116), "More (n)", virtual ListRows and `static-admin.html`.

**Fixes under existing records, no entry:** P-14 (the floating bulk bar leaves the last row in view, D-87), P-21 (a loading or empty table draws no select-all box, Δ-180), P-15 (the cost grid: the lock never moves the words, the total reads, the grid fills its pane, D-112 and ban 11), P-10 (one list inset; the edit grid's phone "•••" a 44px box reaching 6px into the row's space above and below, so a stacked row is 70px, D-118), P-04, P-19, P-24's floor and the queue's two purple statuses (showcase reference screens), and the property list's 1px (`editable-text` and the ghost `time-field` keep their 1px transparent border inside the 8px).

**Δ-287 · Operations dark: the tones lift and the lines step back.** `PROPOSED` · `dark-tones` · P-05 · amends the operations dark values of Δ-61, D-69, D-70 and Δ-224.
- **The gap.** In operations dark the open row, a card in the panel and a board column read 1.04 to 1.09:1 on the panel while the row line read 1.75:1: the lines outranked the tones, and a card in the panel (`--panel-card`, the page's `--background`) sank below the panel, against "tone, not line".
- **The rule.** Operations dark only (`tokens/functional.tokens.json`, its `dark` block); light, presentation and every other dark token are unchanged. Contrast is on the work panel, `--card` #191714:

| Token | Was | Now | On the panel, was | Now |
|---|---|---|---|---|
| `--canvas-hover`, `--panel-hover` | #221f1b | #25221c | 1.09:1 | 1.13:1 |
| `--canvas-pressed`, `--panel-pressed` | #27231f | #292423 | 1.15:1 | 1.17:1 |
| `--panel-card` | `{role.background}` (#11100e, darker than the panel) | #211e1a (lighter) | 1.06:1 | 1.08:1 |
| `--muted`, and so `--board-column` | #1e1b18 | #211e1a | 1.04:1 | 1.08:1 |
| `--border`, and so `--row-divider` and `--header-divider` | #474036 | #3d362d | 1.75:1 | 1.50:1 |

- The floors the contrast test now holds: on the panel the hover at least 1.13:1, and the panel card, `--muted` and the column lighter than the panel and at least 1.06:1; every line under 1.55:1. `--interactive-hover` follows `--panel-hover` (1.13:1). `--border-strong` does not move, so every 3:1 pair on it holds. `--overlay-border` reads `--border` in operations dark (Δ-141), so a dialog's edge is #3d362d, and the test's 1.5:1 floor for that edge still holds. Each token's `$description` gives its new ratio.
- **Not the review's hover.** The review asked for #28241f (1.16:1) and a pressed step of #2e2a24, which break two approved minimums in `tests/contrast.test.mjs` (a ticked row 1.10:1 off the pressed step; the pressed step 1.03:1 under `--secondary`). A press must also still show: `tests/e2e/press.spec.ts` counts a pixel pressed when its three channels move more than 12 in all, and a first pair 6 steps apart lost the press on tabs, nav items, the disclosure and the queue's rows. The highest hover that keeps every minimum and 13 steps is #25221c, with the pressed step #292423 (its blue one step up the ladder; it shows only while a pointer is down). Kaleb's question offers the review's values as an option that fails those floors.
- **A side effect.** The board's card (`--board-card` #27231f, unchanged) sits 1.06:1 on its lighter column, down from 1.10:1; the board's own floor is 1.03:1, so it passes and stays one step above its column. Its picture is in the item. The floor's Artwork box still reads `--surface-sunken`, which this entry does not move.
- **Visible:** `dark-tones` (question; built as option a).
- **Tests:** `tests/contrast.test.mjs`, "operations dark: the tones outrank the lines, and a card in the panel lifts" (with the press's 13 channel steps); `tests/token-contract.test.mjs` (the values); `tests/e2e/workbench-card.spec.ts` and `wave2-finish.spec.ts` (the panel, card, hover and confirm edge as drawn); `tests/e2e/press.spec.ts` (a press shows in operations dark). 39 baselines taken again in `6b932c2`.

**Δ-288 · The peek's header draws its edge.** `PROPOSED` · `peek-header-edge` · P-13, Q-10 · amends D-96's header.
- **The rule.** Docked beside its list, the peek's 44px header draws `--header-divider` under it, in line with the list's tab row. In the phone drawer it draws the same line once the body has scrolled under it, and none at rest: a sentinel at the top of the body, watched by an `IntersectionObserver`, sets `data-scrolled` on the header.
- **Visible:** `peek-header-edge`.
- **Tests:** `tests/components/peek.test.tsx`; `tests/e2e/peek.spec.ts` (docked, and the drawer before and after a scroll). The `ops-queue-1440` baselines in four quadrants (`3f92862`).

**Δ-289 · The peek's title takes the focus with no ring.** `PROPOSED` · `peek-title-focus` · P-23 · amends D-96.
- **The rule.** The peek's title is a focus target for a screen reader (`tabIndex={-1}`), not a control, so WCAG 2.4.7 does not ask a ring of it; the ring sat 1px from its letters as soon as the peek opened from the address. It wears a transparent outline, so forced colours still draw one (the registry bans `outline-none`).
- **Visible:** `peek-title-focus`.
- **Tests:** `tests/components/peek.test.tsx`.

**Δ-290 · A dialog's title outranks an error inside it.** `PROPOSED` · `dialog-title-size` · P-16 · amends D-41's title.
- **The rule.** In operations `DialogTitle` and `.ud-dialog .ud-dialog-title` are `--text-h2` (16px); `AlertTitle` and `.ud-alert-title` are `--text-body` in both designs, so "L'action a échoué" no longer outranks "Passer la commande". Presentation's dialog title (already 20px over a 16px error), `SheetTitle` and the drawer's title stay `--text-h3`: the finding named the dialog.
- **Visible:** `dialog-title-size`.
- **Tests:** `tests/components/panels-polish.test.tsx`, `tests/component-css.test.mjs`, `tests/e2e/panels-polish.spec.ts` (16px over 14px in operations, 20px over 16px in presentation). The alert matrix baseline (`357fcaa`).

**Δ-291 · The undo toast shows no keycaps.** `PROPOSED` · `undo-toast-line` · P-18 · amends D-77's hint.
- **The rule.** "Annuler" carries `aria-keyshortcuts` and a `title` ("Ctrl+Z", "⌘Z" on a Mac) and no visible keys, on every pointer, React and static (`udStatic.toast.undo`): the keycaps wrapped the message to two or three lines. The coarse-pointer rule that hid them is gone.
- **Visible:** `undo-toast-line`.
- **Tests:** `tests/components/panels-polish.test.tsx`, `tests/static-build.test.mjs` (Windows and Mac titles), `tests/e2e/overlays-slice3.spec.ts`, `tests/e2e/ops-actions.spec.ts`.

**Δ-292 · A table's caption starts at its start.** `PROPOSED` · `table-caption-start` · Q-12.
- **The rule.** `TableCaption` and `.ud-table caption` are `text-align: start`. A caption kept the browser's centring, so a table that scrolls sideways on a phone centred it on its full width, out of view.
- **Visible:** `table-caption-start`; the table page's example "With a caption".
- **Tests:** `tests/components/panels-polish.test.tsx`, `tests/component-css.test.mjs`, `tests/e2e/panels-polish.spec.ts`.

**Δ-293 · CodeBlock takes a height limit.** `PROPOSED` · `code-block-height` · Q-15 · extends Δ-283.
- **The rule.** `maxHeight` (React and static JS) and `max_height` (Python) set `--code-block-max-block-size` on the block, a CSS length or a number in px; its `pre` stops there and scrolls inside, in the Tab order as before. None by default. A static value loses `;`, `{` and `}`. GlobalVision's developer data capped its own at 256px.
- **Visible:** `code-block-height`; the code-block page's example "A height limit".
- **Tests:** `tests/components/code-block.test.tsx`, `tests/component-css.test.mjs`, `tests/static-build.test.mjs`, a shared Python case, `tests/e2e/panels-polish.spec.ts`.

**Δ-294 · A static filter row folds into « Filtres (n) » and a bottom sheet on a phone.** `PROPOSED` · `static-filter-drawer` · Q-08 · extends Δ-282, the twin of Δ-152.
- **The rule.** `udStatic.markup.filterBar({ ..., drawer: true, sheetId })` and Python `filter_bar(..., drawer=True, sheet_id=...)` write the trigger (`ud-filter-bar-trigger`, ghost, a ListFilter mask, 44 high) and a bottom `ud-sheet` with no close button inside the row (`data-drawer`). Under 768px the row shows only the trigger; the sheet holds the chips and "+ Filtre" while it is open and gives them back before the trigger when it closes, so the page's listeners on the row keep working. "Effacer" is disabled at 0, sends a cancelable `ud-filter-clear` `{ fields }`, removes the chips and puts the focus on "+ Filtre" (or "Terminé" when there is no add). "Terminé" closes the sheet and gives the focus back to the trigger. The count and the live line follow the chips, in the trigger's language (the row carries no `lang`). From 768px an open sheet closes. The words are `FILTER_BAR_WORDS`, the React drawer's own.
- **Visible:** `static-filter-drawer`; the static catalog's order filters on a phone.
- **Tests:** `tests/static-build.test.mjs` (the markup, the sheet holding the chips, the events, Effacer and Terminé), `tests/component-css.test.mjs`, two shared Python cases, `tests/e2e/panels-polish.spec.ts` (375 and 1280), `tests/e2e/static-twins.spec.ts`.

**Δ-295 · `ud-divided`, D-118's line for any phone list.** `PROPOSED` · `static-divided-list` · Q-04 · extends D-118.
- **The rule.** Under 768px each child of `.ud-divided` after the first takes the `--row-divider` above it, its padding above `--space-2` less the line, as a ListRows phone list; the list's own gap gives the space above the line. `data-divided="always"` keeps the line at every width. For a phone list that is not ListRows (Boutique's people, shop entries, kits), from one shared class rather than a local copy.
- **Visible:** `static-divided-list`; the catalog's "Personnes inscrites".
- **Tests:** `tests/component-css.test.mjs`, `tests/e2e/panels-polish.spec.ts`.

**Δ-296 · A static row's controls have a keyboard route.** `PROPOSED` · `static-row-space` · Q-13 · amends D-86's Tab order for a row with nothing to open.
- **The rule.** A `ListRow` with no `href` or `onOpen` (`data-static`, Δ-261) keeps its controls in the Tab order after its title, since it has no peek to hold them, unless it sits in a context menu's trigger (the menu is their route). Space on its title presses its first enabled control, unless the list ticks rows (`spaceTicks`, D-86 keeps Space ticking there), the event was handled, or the row is disabled. The static twin does the same: `dist/ud-static.js` mounts it on `.ud-list-row[data-static]`.
- **Visible:** `static-row-space`.
- **Tests:** `tests/components/panels-polish.test.tsx` (4), `tests/static-build.test.mjs`, `tests/e2e/panels-polish.spec.ts`.

**Δ-297 · Four more static helpers.** `PROPOSED` · `static-helpers` · Q-16 · extends D-83.
- **The rule.** `udStatic.markup.breadcrumbs`, `descriptionList` (`dense`), `pagination` and `listRow`, and the Python `breadcrumbs`, `description_list(dense=)`, `pagination` and `list_row`, write the markup `css/components.css` documents, the same bytes on both sides (11 shared cases). Pagination writes links from an `href` template (`"?page={page}"`), or buttons with `data-page` for the page's own script. `PAGINATION_WORDS`, `paginationRange` and `BREADCRUMBS_WORDS` are copies of the registry's, since the script carries no React; a test holds them equal and holds the static breadcrumbs and pagination to the elements and attributes of their React twins. The tools that wrote this markup by hand (Pages' breadcrumbs and specifications, Parquet's pages and attention rows) can call them. `static-admin.html`, `link_tabs()` and `board()` are not built.
- **Visible:** `static-helpers` (a batch).
- **Tests:** `tests/static-build.test.mjs` (the exact markup), 11 shared cases in `py/tests/cases.json`, `py/tests/test_udstatic.py`, `tests/components/panels-polish.test.tsx` (the words, the range for every page up to 14, the same elements as `Pagination` and `Breadcrumbs`).

**Δ-298 · usePeek's first check waits for the address's item on a page the server rendered.** `PROPOSED` · `peek-hydration` · amends the review line of 2026-12-18 under Δ-265 ("It now runs on the first render and when the rows change"). Found by GlobalVision on v5.1.0.
- **The gap.** Hydration's render reads `useSyncExternalStore`'s server snapshot, which holds no item. The first check ran there and was spent, and the address's item came on the next render, so it was never checked: an address naming a row the list never held stayed open after a full page load (GlobalVision contains it with `useHydratedIds`).
- **The rule.** The first check runs on the first render whose item came from the address. When the hook mounts with no item while the address holds one, it waits for that item's render. An address with no item at mount spends the first check at once, so an item a later Back, Forward or press brings is never closed against the list in hand. The check also runs when the item changes; with the same rows it closes nothing, as before.
- **Known limits, not fixed:** (a) a row the list held, now gone, named again by Back or Forward while the list read has the same rows stays open; (b) a row named while the list leaves it out, with no list read on the way, stays open until the rows change; (c) an address naming an item over an empty list keeps the peek open, since the close is skipped while `ids` is empty so a loading list is never closed. A v5.3 candidate for (c): `usePeek({ ids, ready })`, with a test for each side and a line in D-96's empty-list rule.
- **Visible:** `peek-hydration`.
- **Tests:** `tests/components/peek.test.tsx`, "on a page the server rendered" (4, `renderToString` then `hydrateRoot` against the address); "closes an item from the address the list never held" failed before.

**Δ-299 · A ticked checkbox is ink.** `APPROVED` Kaleb, 2026-12-19, in chat: "Ok for ticked checkboxes" (`s1-checkbox-ink`, as built) · P-01, Q-05 · amends D-84.
- **The rule.** A ticked or "some" box, React `Checkbox` and static `ud-checkbox`, fills `--foreground` with its tick in `--background`, never the accent: a tick is a state repeated down a column or a list, and a repeated element never carries the accent (D-09). It hovers to `color-mix(in oklab, var(--foreground) 88%, var(--background))` and presses to the same at 80%, held as the part's own custom properties `--checkbox-ink-hover` and `--checkbox-ink-pressed` on the box, not new tokens. Q-05 had proposed `--interactive-selected-border`; the review chose ink (P-01).
- **Visible:** `s1-checkbox-ink`.
- **Tests:** `tests/components/v520-s1.test.tsx`, "P-01: a ticked checkbox fills with ink"; `tests/e2e/v520-s1.spec.ts`, "P-01: a ticked checkbox is ink" (light and dark); `tests/e2e/workbench-controls.spec.ts` (the hover and the press now ink). The checkbox matrix baseline.

**Δ-300 · A data table's checks rest hidden on a mouse.** `PROPOSED` · `s1-table-check` · P-03 · extends Δ-215 to tables.
- **The rule.** From 768px with a fine pointer and hover, a row's check shows on the row pointed at or holding the focus, every row's once a row is ticked (`data-selecting` on the table), the header's on the table pointed at. Only the box fades (its own wrapper, the slot `data-table-check-box`), on `--motion-duration-fast`, so the column keeps its width, nothing moves, the check's press stays instant and the sticky cell keeps its opacity. Touch and phones keep them shown. Classes in `data-table.tsx`, since DataTable has no static twin.
- **Visible:** `s1-table-check`.
- **Tests:** `tests/components/v520-s1.test.tsx`, "P-03: the table's checks hide at rest"; `tests/e2e/v520-s1.spec.ts`, "P-03: the table's checks rest hidden on a mouse" (and on touch).

**Δ-301 · A header's affordance glyph rests hidden on a mouse.** `PROPOSED` · `s1-header-glyphs` · P-08 (tables and the grid).
- **The rule.** An unsorted column's ⇅ (`TableHead`, `ud-table-sort`) and the edit grid header's menu chevron show on the header's hover or focus, the chevron also while its menu is open; only the sorted column's arrow shows at rest. The glyph fades and keeps its room. Touch keeps them.
- **Visible:** `s1-header-glyphs` (question; built as option a, the alternative keeps them at 40%).
- **Tests:** `tests/components/v520-s1.test.tsx`, "P-08: a header's glyph shows on hover or focus, the sorted arrow always"; `tests/e2e/v520-s1.spec.ts`, its three tests (the table, the grid, the static table). The edit grid's matrix baseline.

**Δ-302 · A grouped table keeps its groups on a phone.** `PROPOSED` · `s1-phone-groups` · P-20.
- **The rule.** DataTable's phone list draws each group under a `ListRowGroup` heading in the desk's order, with its count and the desk's fold (one folded state); it pages 25 rows, the headings apart, and a group a page cuts starts the next page under its heading again. `mobile(row, context)` hears `context.grouping`, so a row leaves out the column the heading names (`DataTableMobileContext`). `groupHeadingLevel` (2, 3 or 4; default 2) sets the headings' level, as `Board` does: axe's heading order failed with h3 under the page's h1.
- **Visible:** `s1-phone-groups`.
- **Tests:** `tests/components/v520-s1.test.tsx`, "P-20: the phone list keeps the table's groups"; `tests/components/data-table.test.tsx`; `tests/e2e/v520-s1.spec.ts`, "P-20: a grouped table keeps its groups on a phone"; `tests/e2e/data-table.spec.ts` and `filters-and-views.spec.ts` (the phone list is one list per group).

**Δ-303 · A row's check rings its square, on the title's line.** `PROPOSED` · `s1-check-ring` · P-06.
- **The rule.** ListRow's selection check and the static row's draw the focus ring round the 20px square, 28px across, inside the row and clear of the title, not round the 44px target. Where a row stacks (the list under 40rem, the container query the row's own layout uses) and has a second line, the check's box runs from the row's top as tall as the top padding, the line (`1lh`) and the same again, so it centres on the title's line (less the row divider's width under it on a phone). The task tool's own check keeps its scenario's ring.
- **Visible:** `s1-check-ring`.
- **Tests:** `tests/components/v520-s1.test.tsx`, "P-06: a row's check rings its square and sits on the title's line"; `tests/e2e/v520-s1.spec.ts`, "P-06" at 375; `tests/e2e/list-row.spec.ts` (the ring on the square). The list-row matrix baseline.

**Δ-304 · CheckboxField, in core.** `PROPOSED` · `s1-checkbox-field` · Q-06.
- **The rule.** `CheckboxField` (`checkbox-field`, in `core` beside `Checkbox`) is a checkbox and its words on one line, the whole line the press: the React twin of `ud-checkbox-field`. The box lines up with the text above it, the words sit `--space-2` after it, the line hovers and presses the box, and the ring goes round the 20px square. The checkbox's props and ref go to the box, `className` to the line. Its target is pulled out on the start side by `calc((var(--touch-target-min) - 1.25rem) / -2)`, into the container's padding, so it must not meet an `overflow: hidden` edge. The static `ud-checkbox-field` takes the same alignment and spacing.
- **Visible:** `s1-checkbox-field` (question; built as option a, a part of its own; the alternative is a `label` prop on `Checkbox`).
- **Tests:** `tests/components/checkbox-field.test.tsx`, "CheckboxField (v5.2.0 Q-06)"; `tests/e2e/v520-s1.spec.ts`, "Q-06: CheckboxField lines its box up with the text above"; `scripts/test-registry.mjs` (the item, its `core` files).

**Δ-305 · A ticked row's tag sits on the card.** `PROPOSED` · `s1-ticked-tag` · the review's ticked-row line.
- **The rule.** On a ticked list row and a selected table row a subtle tag's tint (a `Badge` or `StatusBadge`, React and static) gives way to `--card`, its words in its tone's text (AA on the card in every profile), so its tint never merges into the selected fill. The solid tag and the icon status keep their look.
- **Visible:** `s1-ticked-tag` (question).
- **Tests:** `tests/components/v520-s1.test.tsx`, "the ticked row's tag sits on the card"; `tests/contrast.test.mjs`; `tests/e2e/v520-s1.spec.ts`, "the ticked row's tag" (light and dark).

**Δ-306 · Two or more figures side by side are a MetricGroup.** `PROPOSED` · `v520-metric-group` · Q-01, P-02 · under D-71.
- **The rule.** `MetricGroup` (`metric-group`, in `core`, installs `card` and `metric-card`) holds several figures read together in one surface, parted by 1px `--row-divider` lines between columns and rows, never on the outer edge. It renders `Card` (the slot `card`, plus `data-metric-group`), wears `ud-metric-group` and is `role="group"` named by its `aria-label`. Cells by the room the group has (a container query): one to a row under 20rem, two from 20rem, four from 40rem; a group that fills one row shares it (three figures are thirds), several rows keep their columns. A lone figure may be a `MetricCard`. Inside a card a MetricCard or `ud-metric-card` is flat: no fill, edge, corners, shadow or padding of its own (D-71, no card inside a card). The figure is `min(--text-h1, 1.5rem)`: 20px in operations (a fixed 24px, above the page's own h1), still 24px in presentation, and wraps in its cell. The static twin `ud-metric-group`: `udStatic.markup.metricGroup({ metrics, label, lang })` and Python `metric_group(metrics, label=None, lang='fr')`. `examples/static-catalog.html`'s "La semaine en chiffres" is one group. Loose MetricCards side by side in a card draw no line between them: their grid is the page's, so MetricGroup owns the lines. `container-type: inline-size` takes the group's width from its column, never its content.
- **Kaleb, on Boutique:** "The first card, each items don't have seperation is that our design system like that no outline or whatsoever".
- **Visible:** `v520-metric-group` (question).
- **Tests:** `tests/components/metric-group.test.tsx` (5), `tests/component-css.test.mjs` ("the metric group: one surface, ..."), `tests/static-build.test.mjs` ("Metric group: the static twin ..."), `py/tests/test_udstatic.py` (`MetricGroup`, 2) and two shared cases, `scripts/test-registry.mjs`, `tests/workbench/coverage.test.ts`.

**Δ-307 · A count is a plain muted figure, never a box; the empty state's icon is bare.** `PROPOSED` · `v520-plain-counts` · P-07 · amends D-72's Counter wording, D-95's empty state and Δ-275's placeholder.
- **The rule.** `Counter` and `ud-counter` are a plain figure in `--muted-foreground`, tabular, still `--counter-height` high, with no fill, no corners and no least width: the label beside it says what it counts. The neutral fill was 1.03:1 on the canvas and 1.16:1 on white, so the same count looked boxed on the current nav item and bare beside it, and boxed everywhere in dark. Nav items, list group headings and tabs that show a Counter change with it. `EmptyState`'s and `ud-empty-state-icon`'s cause icon is drawn bare, 24px, muted, with no disc (the disc was invisible on the queue's canvas). NavItem's `countLoading` placeholder, the last box where a count goes, is the Skeleton's own muted bar, `--counter-height` high and about one figure wide (`w-4`), so the room reads as a figure to come (the lead, `e6c48e4`).
- **Visible:** `v520-plain-counts`.
- **Tests:** `tests/components/nav-and-appearance.test.tsx` (the Counter block; "countLoading holds the counter's room ..."), `tests/component-css.test.mjs` ("the counter is a plain muted figure, no box, ..."), `tests/contrast.test.mjs`, `tests/e2e/workbench-shell.spec.ts` (the plain figure). The list-row, counter and nav-item matrix baselines.

**Δ-308 · No results says what its action clears.** `PROPOSED` · `v520-clear-search` · P-22 · under D-95.
- **The rule.** `EmptyState` takes `clears="search"` and the word `clearSearch` ("Effacer la recherche", "Clear search", in `EMPTY_STATE_WORDS`, overridable by `words.clearSearch`): a search that left nothing, with no filter set, offers to clear the search instead of filters nobody set. `clears="filters"` stays the default. The page knows which is set: the job queue passes `clears` and `onClear` and the part writes the word (the lead, `44a0aac`).
- **Visible:** `v520-clear-search`.
- **Tests:** `tests/components/figures-and-records.test.tsx`; `tests/components/v520-lead.test.tsx`, "P-22: the job queue's empty state says what it clears" (failed before the wiring).

**Δ-309 · A record's header names the job once.** `PROPOSED` · `v520-record-once` · P-11 · under D-102.
- **The rule.** A record's header names the job: its title, its one status, the client under it. The properties hold the rest; the due date comes up in the header only when it is late ("Overdue · date"). From 1024px the record's top inset is on its header and its sidebar (`--surface-padding`, `record-layout` and `ud-record`), so the sidebar's 1px rule starts at the line above the record, not 17px under it; a page puts the record flush under that line from 1024px (OpsRecord's pane inset drops its top there).
- **Visible:** `v520-record-once`.
- **Tests:** `tests/component-css.test.mjs` ("the record carries its own top inset on its columns, ..."); `tests/e2e/record.spec.ts` (the header shows the client alone and "Overdue" once late; the rule's start, the table's two edges, every property's start).

**Δ-310 · A table in a card keeps the card's inset and its fill.** `PROPOSED` · `v520-record-once`, `v520-total-band` · P-11, the record's total band · under D-71.
- **The rule.** In a card (`ud-card` or `Card`), a table's first and last cells (static `ud-table` or React `Table`, so every DataTable in a Card) take the card's inset, `--surface-padding`, so the words start under the card's title and the figures end at its inset (they sat 4px left of it). The total band (`tfoot`, `TableFooter`) takes the card's own fill, marked by its 1px rule and its weight, in light and dark alike: its `--muted` band vanished on the card in light and showed a step lighter in dark. The rule sits beside the record layout in `css/components.css`, not in the table's own block.
- **Visible:** `v520-total-band`, and the table's edges in `v520-record-once`.
- **Tests:** `tests/component-css.test.mjs` (the table in a card and the total band); `tests/e2e/record.spec.ts` (the table's two edges).

**Δ-311 · A due date that is not near takes the colour around it.** `PROPOSED` · `v520-due-ink` · P-12 · clarifies D-99's scope, no rule change.
- **The rule.** `DueDate` with status `none` takes the colour of where it sits instead of the muted text: still muted in a list row's or a board card's meta, which are muted themselves, and ink in a property's value (D-97), where the muted date read as "no due date set". Soon, today, overdue and done keep their looks. The record's Due property and the DatePicker's `due` ghost trigger show the date in ink.
- **Visible:** `v520-due-ink`.
- **Tests:** `tests/components/due-and-relative.test.tsx`.

**Δ-312 · In a record's header the status is the one box, and the title row wraps.** `PROPOSED` · `v520-record-header` · P-17 · under D-102 and D-75.
- **The rule.** `AppShellHeader`'s title row wraps (`flex-wrap`, 4px between lines): the status icon stays at the title's start and the badge drops under a long title instead of squeezing it (at 375 the title was squeezed to about 150px and three lines). The slot before the title (`status`) takes an icon only; the record's one box is the `badge`, after the title. A category is words in the description ("Brodé · Club de soccer ..."), as the workbench's app-shell-header and presence pages show (the presence page by the lead, `a58832d`).
- **Visible:** `v520-record-header`.
- **Tests:** `tests/components/figures-and-records.test.tsx`, "AppShellHeader's title row wraps instead of squeezing the title (P-17)"; `tests/components/v520-lead-frame.test.tsx`, "P-17 on the presence page ..." (failed before).

**Δ-313 · The state most rows rest in takes no box.** `PROPOSED` · `v520-resting-state` · Q-11 · amends D-75.
- **The rule.** An absence (no draft, no order) or the state most rows rest in is muted plain text, or nothing: a box marks a state worth seeing, and a column of the same box on every row is noise. No code: `StatusBadge` already has the tag and the icon looks, and plain muted text is the page's own. DESIGN.md "Labels on a row" says it.
- **Evidence:** Boutique's staff list (« Pas de brouillon » on 10 of 13 rows) and the organizer's dashboard (« Aucune commande » 4 times, « Envoyée » 4 times); Kaleb's "too many labels".
- **Visible:** `v520-resting-state` (question).
- **Tests:** none; a rule sentence.

**Δ-314 · CommittedInput shows the value the page kept.** `PROPOSED` · `v520-figures-batch` · Q-14 · under Δ-267.
- **The rule.** `onCommit` may return, or resolve to, the value the page kept (a figure clamped to its range, rounded or made whole; a text set in capitals), and the field shows it, even when the page's value does not move. Only the field's own kind counts: a string for text, a finite number or `null` for a figure; anything else (`undefined`, a response object) leaves the committed value showing, as before. Additive. GlobalVision can drop `settleFigure`'s refusal and return `fitFigure`'s figure.
- **Visible:** `v520-figures-batch`, its first line; `?component=committed-input`, "The page keeps another figure".
- **Tests:** `tests/components/committed-input.test.tsx`, "CommittedInput shows the value the page kept (Q-14)".

**Δ-315 · Tabs are underlined by default.** `PROPOSED` · `v520-tabs-default` · Q-03 · amends D-92's v4.2.0 note.
- **The rule.** With no `variant`, `TabsList` is the underline look, the words over a 2px line (D-92's sections look). `variant="track"` is deprecated and goes in v6.0.0; a screen that wants it passes it. A `TabsList` restyled with a `grid-cols-*` class or a fill other than `bg-transparent` or `bg-none` is a choice of views, which is `ChoiceGroup variant="segmented"`: the checker warns (`tabs-as-choice`). The checker gains a warning level: a finding with `level: "warning"` prints `warning:` and never fails the exit code (`docs/checker-rules.md`).
- **For GlobalVision:** 16 `TabsList` call sites take the default and change look at the bump; the checker warns on five of them, each a choice of two or three views that becomes a segmented ChoiceGroup or passes `variant="track"` until it moves. **For Boutique:** two call sites take the underline look.
- **Visible:** `v520-tabs-default` (question; built as option a).
- **Tests:** `tests/components/search-and-tabs.test.tsx` (a `TabsList` with no variant is the underline); `tests/checker.test.mjs` (`tabs-as-choice` and the warning level).

**Δ-316 · A part that scrolls sideways fades the edge that hides content.** `PROPOSED` · `v520-view-tabs-fade`, `v520-board-fade` · P-09, the board's end note.
- **The rule.** `ViewTabs`' nav, `Board` and the static `ud-board` fade their last `--space-8` (32px) while content is hidden past the end, and their first once scrolled: a CSS mask (`black` to `transparent`), so it reads any background and works in forced colours (the Δ-98 test exempts these gradients). One core, `overflow-edges.ts` (in `core`): `watchOverflowEdges(element)` marks `data-overflow-start` and `data-overflow-end` while content is hidden past an edge (1px of slack; right to left read as its distance), on scroll, resize and a child added. `ViewTabs` and `Board` install it; `dist/ud-static.js` runs it on `ud-board`.
- **Visible:** `v520-view-tabs-fade`, `v520-board-fade`.
- **Tests:** `tests/components/overflow-edges.test.ts`, "watchOverflowEdges"; `tests/components/saved-views.test.tsx`, `tests/components/board.test.tsx`; `tests/component-css.test.mjs`, "a board fades the end that hides columns, ..."; `tests/static-build.test.mjs`, "Board: a static ud-board marks the end that hides columns, ...". The board matrix and ops-board baselines.

**Δ-317 · An open nav group's chevron shows on hover or focus.** `PROPOSED` · `v520-nav-chevrons` · P-08 (the nav group chevrons) · amends D-69's NavGroup.
- **The rule.** `NavGroup`'s chevron, and the static `ud-nav-group`'s, hides while the group is open and its heading is neither hovered nor focused, on a device with hover (`@media (hover: hover)`); a folded group keeps it, and touch always shows it. It fades on `--motion-duration-fast`.
- **Visible:** `v520-nav-chevrons`.
- **Tests:** `tests/components/nav-and-appearance.test.tsx`; `tests/component-css.test.mjs`, "an open static nav group's chevron shows on hover or focus ...". Every operations page with a sidebar at a desk width changes picture.

**Δ-318 · In operations a disclosure leads with its chevron.** `PROPOSED` · `v520-disclosure` · Q-09.
- **The rule.** A chevron at a row's end, pointing right, reads as a link to another page. Under `data-design="operations"`, `ud-disclosure` (and `Disclosure`, which writes it) draws the chevron before the title, as the list group's toggle and `Fold` do; it still turns, fast. Presentation keeps it at the end, for a question and its answer.
- **Visible:** `v520-disclosure`.
- **Tests:** `tests/component-css.test.mjs`, "operations leads a disclosure with its chevron; presentation keeps it at the end (Q-09)". The `ops-record-375` operations baselines.

**Δ-319 · In operations, choice rows are one group.** `PROPOSED` · `v520-choice-rows` · Q-02 · amends D-59.
- **The rule.** Under `data-design="operations"`, `ChoiceGroup variant="rows"` (and `ud-choice-group[data-variant="rows"]`) is one box on `--border` and `--radius`, its rows parted by `--row-divider` lines, as a table's; no edge, corners or inset ring on a row; the chosen row keeps its mark and fill, and the focus ring sits inside the group's edge. The same rules draw React and static, through the `data-slot` and `data-variant` both write. Presentation keeps a box per row (D-59).
- **Visible:** `v520-choice-rows`.
- **Tests:** `tests/component-css.test.mjs`, "operations draws rows as one group with dividers, for the React and the static twin alike (Q-02)". The choice-group matrix baseline.

**Δ-320 · The Appearance section is a registry part.** `PROPOSED` · `v520-appearance` · Q-07 · amends D-70 and Δ-274.
- **The rule.** `AppearanceSettings` (`appearance-settings`, in `core` with `appearance-core.ts`) is the Appearance section every tool uses instead of copying `examples/appearance-settings.tsx`: Thème (Clair, Sombre, Système), then Densité (Standard, Compacte, and Automatique first where `compactScreens` names a screen that opens compact), both `ChoiceGroup variant="segmented"`, then the single keys' switch (D-88, on by default where `density` is). It reads the app's `AppearanceProvider` (`useAppearanceContext()`), so a page and its settings share one choice, each applied at once and kept under the provider's `storageKey`: no save button, no accent. `density={false}` for a tool with no rows, `heading={false}` inside D-119's toolbar Dialog, `account` for the account sentence, `lang` and `words`. The heights are in the note ("44 px en Standard et 36 px en Compacte"), so the segments stay short. The words and the order live in `appearance-core.ts` (no React), which the static twin reads: `ud-appearance`, written by `udStatic.markup.appearance(...)` and Python `appearance(...)`, run by `dist/ud-static.js`, reads the stored choice under the section's `data-storage-key` (the tool's own key, so a choice made before carries over), writes `data-theme` and `data-density` on `<html>`, stores each change as the hook does and follows the device while Système is chosen. The static twin has no switch and keeps a stored `singleKeys` as it found it. The example composes the part under its own provider.
- **Open:** a static page should set the stored theme before first paint; the React side has `appearanceScript()`, and no static helper is built.
- **Visible:** `v520-appearance` (question; built as option a).
- **Tests:** `tests/components/appearance-settings.test.tsx` (the part, `appearance-core.ts`, the static twin); `tests/static-build.test.mjs`, the two "Appearance:" tests; `tests/component-css.test.mjs`, "the Appearance section lays its title, fields and switch on the spacing roles (Q-07)"; `py/tests/test_udstatic.py` (`Appearance`, 3) and three shared cases; `scripts/test-registry.mjs`.

**Δ-321 · Steps go two by two under 40rem.** `PROPOSED` · `v520-floor` · P-24.
- **The rule.** `ud-steps` (and `Steps`) is a two-column grid under 40rem, so no step is left alone on a line; each step's mark keeps its size at the start of its cell.
- **Visible:** `v520-floor`, with the press screen's own changes (a larger settings title, only a waiting job tagged, taller rows).
- **Tests:** `tests/components/ops-pages-v520.test.tsx`, "the floor (P-24)". The ops-floor baselines.

The next derived ID is Δ-322.
