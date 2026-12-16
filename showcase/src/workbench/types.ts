import type { ReactNode } from 'react';

/**
 * The states a matrix column can show. hover, pressed and focus-visible are forced by the cell
 * (force-states.ts); every other state is the real prop or attribute, set by the spec's render.
 * Add a state here when a component needs one (selected, error, ...), then give it a label and,
 * if it is forced, an entry in FORCED_BY_STATE.
 */
export type MatrixState = 'rest' | 'hover' | 'pressed' | 'focus-visible' | 'disabled' | 'pending';

export const STATE_LABEL: Record<MatrixState, string> = {
  rest: 'Rest',
  hover: 'Hover',
  pressed: 'Pressed',
  'focus-visible': 'Focus visible',
  disabled: 'Disabled',
  pending: 'Pending',
};

/** One axis of the matrix: the rows (the first axis) or the blocks (the second). */
export interface MatrixAxis {
  /** A key: the address uses it (`size=compact`) and each cell carries it (`data-size`). */
  name: string;
  label: string;
  values: readonly string[];
}

/** What a render function receives: one value per axis, the state, and the specimen text. */
export interface MatrixCell {
  values: Record<string, string>;
  state: MatrixState;
  /** The visible label to use, so every cell is named the same way. */
  label: string;
}

/** A reason in words, or null when the cell applies. A cell that does not apply shows "n/a" and it. */
export type Applies = (cell: MatrixCell) => string | null;

/** The static twin: the shipped `ud-*` classes, rendered under each React row. */
export interface StaticTwin {
  /** The row header, for example "Static ud-btn". */
  label: string;
  /** The class list per row, for the header line. */
  classes: (values: Record<string, string>) => string | null;
  /** A whole static row that does not exist (no class for this variant or size), with the reason. */
  rowNotApplicable?: (values: Record<string, string>) => string | null;
  /** A single static cell that does not exist (no pending state, ...), with the reason. */
  notApplicable?: Applies;
  render: (cell: MatrixCell) => ReactNode;
}

/**
 * A block under the matrix (wave 5 slice 1, W5-04, W5-05): a comparison or a composition that is not
 * a cell, such as the v4 part beside the v5 part (V4Compare) or a part drawn through render. It is
 * drawn once per quadrant with &quadrants=1, else once, and never inside .wb-quadrants, so the
 * matrix's screenshot does not see it. Its render is a component: it may hold state.
 */
export interface SpecBlock {
  /** A key, also the block's data-block. */
  id: string;
  /** The heading, plain sentence case. */
  title: string;
  /** One line under the heading: what to look at. */
  note?: string;
  /** Called with the quadrant's label ("Presentation, light"), or '' when drawn once, so a landmark
   * the block draws in each quadrant can take a name of its own (axe's landmark-unique). */
  render: (where: string) => ReactNode;
}

/**
 * One component page. Add a file to showcase/src/workbench/specs/ that default-exports one of these:
 * the rail, the address (?component=<name>) and the tests pick it up. No shared file to edit.
 */
export interface ComponentSpec {
  /** The registry item's name (registry.json), also the address key: ?component=<name>. */
  name: string;
  /** The React name, as a product imports it. */
  title: string;
  /** The rail group: Actions, Status, Fields, Content, Overlays, Navigation, Media and identity, Shells, Scenario. */
  group: string;
  /** The "use when" line, from DESIGN.md "Components". */
  useWhen: string;
  /** The registry source file, relative to the repository root. */
  source: string;
  /** The rules and decisions that govern it: AGENTS.md rules, DESIGN.md bans and D-nn numbers. */
  rules: readonly string[];
  /** Rows first, then blocks. Zero, one or two axes. */
  axes: readonly MatrixAxis[];
  /** The matrix columns, in order. */
  states: readonly MatrixState[];
  /** States left out of the matrix on purpose, each with its reason, shown under the grid. */
  notInMatrix?: Readonly<Record<string, string>>;
  /** The visible label of every cell. */
  label: string;
  /** A cell that does not apply, with the reason. */
  notApplicable?: Applies;
  /** The registry component in one cell. Set the real props for real states (disabled, pending). */
  render: (cell: MatrixCell) => ReactNode;
  /** The static `ud-*` twin, when one ships (css/components.css). */
  staticTwin?: StaticTwin;
  /** What measure mode measures in a cell: a selector inside the cell, or its first element. */
  measure?: string;
  /**
   * A row whose rest cell draws and whose every other state is n/a for one reason (an open overlay in
   * a frame) takes the whole row: its frame gets the row's width instead of one column's, and the
   * reason is said once under it (W2-37, Δ-140). Example pages with state columns set it.
   */
  spanRestRows?: boolean;
  /** Blocks under the matrix (SpecBlock). */
  blocks?: readonly SpecBlock[];
}
