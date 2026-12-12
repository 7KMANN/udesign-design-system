# Proposals

Candidate token sets shown in the showcase for the owner's visual approval (AGENTS.md "Scenarios and
changing the system", step 2). Each folder holds one overlay stylesheet, `tokens.css`, loaded after
`dist/tokens.css`, and a `README.md` with its pitch and spec. Nothing here is released and no product
may adopt it. The approved proposal moves into `tokens/` and is recorded in `docs/v2/DECISIONS.md`;
the others are deleted.

An **option** (`a-opt-*`) stages one answer to an open question on a proposal, so the owner can
see the answers side by side before choosing. Its `tokens.css` starts with an `@import` of the
proposal's own file and adds only its rules, so the proposal stays the single source; an option
that is the proposal as built is that one `@import`. Its entry in `index.json` adds `question`
and `option`, the owner's words: compare mode titles each frame with the option and names the
question once above the frames. An option is not a decision.

Research behind them: `docs/research/2026-12-ops-reskin/` (ECH-527).
