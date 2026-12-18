import type { BoardWords } from "@/components/ui/board-core"
import type { ListRowWords } from "@/components/ui/list-row"

// A minor release adds no required member to an exported words type (v5.1.0's final review): a product
// that typed a full words record on v5.0.1 still compiles after the update. `npm run typecheck:registry`
// and `npx tsc --noEmit -p .` both read this folder: each function below takes the type without the
// word v5.1.0 added, and compiles only while that word stays optional. tests/components/registry-types.test.ts
// holds this file in place.

/** ListRowWords as v5.0.1 had it, without selectAll (Δ-264). */
export const listRowWordsOfV501 = (words: Omit<ListRowWords, "selectAll">): ListRowWords => words

/** BoardWords as v5.0.1 had it, without instructionsReadOnly (Δ-269). */
export const boardWordsOfV501 = (words: Omit<BoardWords, "instructionsReadOnly">): BoardWords => words
