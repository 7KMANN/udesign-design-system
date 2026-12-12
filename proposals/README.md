# Proposals

Candidate token sets shown in the showcase for the owner's visual approval (AGENTS.md "Scenarios and
changing the system", step 2). Each folder holds one overlay stylesheet, `tokens.css`, loaded after
`dist/tokens.css`, and a `README.md` with its pitch and spec. Nothing here is released and no product
may adopt it. The approved proposal moves into `tokens/` and is recorded in `docs/v2/DECISIONS.md`.

An **option** (`a-opt-*`) stages one answer to an open question on a proposal, so the owner can
see the answers side by side before choosing. Its `tokens.css` starts with an `@import` of the
proposal's own file and adds only its rules, so the proposal stays the single source; an option
that is the proposal as built is that one `@import`. Its entry in `index.json` adds `question`
and `option`, the owner's words: compare mode titles each frame with the option and names the
question once above the frames. An option is not a decision.

## Status

A new proposal or option starts with no `status` in `index.json`: it is live, and the showcase's
Proposal menu lists it. Once Kaleb answers, its entry gains one of three states, it leaves the
menu, and an address that names it loads without an overlay:

- `"in-base"`: built into `tokens/` (its `tokens.css` becomes a comment, so an old link loads
  nothing). Its README stays as the record of what was proposed.
- `"answered"`: an option Kaleb did not choose. Its `tokens.css` becomes a comment; its README stays
  as the record of what he compared.
- `"archived"`: a proposal Kaleb did not choose. Kept as written, as history; it was drawn on an
  older base and may no longer render as designed.

`recommended` marks the one live proposal the showcase opens compare on; it is `false` on every
entry with a status.

Since wave 1 (v4.0.0, D-69 and D-70), none is live: A. Quiet Canvas, `a-opt-lines-tables` and
`a-opt-density-toggle` are in the base; the other four options are answered; B, B2, C and H are
archived.

Research behind them: `docs/research/2026-12-ops-reskin/` (ECH-527).
