// The static board (ud-board): markup only, no moves (D-111). v5.2.0 (the board's trivia line, P-09):
// mount marks the end that hides columns, and the start once scrolled, with the React Board's own core
// (registry/new-york/ui/overflow-edges.ts); dist/tokens.css fades a marked end.

import { watchOverflowEdges } from "../../registry/new-york/ui/overflow-edges"
import { claim, within } from "./html"

/** Marks the ends of every ud-board in root that hide columns, as it scrolls or changes size. */
export function mount(root: ParentNode): void {
  for (const board of within(root, ".ud-board")) {
    if (claim(board, "Board")) watchOverflowEdges(board)
  }
}
