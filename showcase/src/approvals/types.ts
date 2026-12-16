// The approval tool's files (ECH-527, docs/superpowers/specs/2026-12-15-approval-tool-design.md).
// approvals/<id>.json is an ApprovalSet, written by whoever builds the release; approvals/<id>.answers.json
// is an AnswersFile, written only by the tool's server (showcase/src/approvals/server.ts). The rules each
// file must follow are checked in validate.ts, which the page, the server and the tests share.

/** What one item asks: look at a change, answer a question, or approve a batch of invisible changes. */
export type ItemKind = 'change' | 'question' | 'batch';

/** A frame the item shows: the page in light, in dark, or at a phone's width (375px, light). */
export type FrameView = 'light' | 'dark' | 'phone';

/** What the owner said: approved, needs a change (with a note), or later. */
export type Verdict = 'approved' | 'change' | 'later';

export interface ApprovalGroup {
  id: string;
  title: string;
}

/** A picture in approvals/<set id>/, such as a before and after. src starts with the set's id. */
export interface ApprovalImage {
  src: string;
  label: string;
}

export interface ApprovalOption {
  value: string;
  label: string;
  description?: string;
  /** Exactly one option per question, listed first: the tool preselects it. */
  recommended?: boolean;
  /** What the pages show today. */
  asBuilt?: boolean;
}

interface ItemBase {
  id: string;
  group: string;
  kind: ItemKind;
  title: string;
  /** One or two plain sentences: what changed, or what the choice is. */
  what: string;
  /** What to do in the frame to see it. */
  try?: string;
  /** Decision and change records, such as "D-96" or "Δ-192". */
  records?: string[];
  /** A showcase address starting with "?", such as "?page=ops-queue&design=operations". */
  page?: string;
  /** The frames, light, dark and phone by default. */
  views?: FrameView[];
  images?: ApprovalImage[];
}

export interface ChangeItem extends ItemBase {
  kind: 'change';
}

export interface QuestionItem extends ItemBase {
  kind: 'question';
  options: ApprovalOption[];
}

export interface BatchItem extends ItemBase {
  kind: 'batch';
  lines: string[];
}

export type ApprovalItem = ChangeItem | QuestionItem | BatchItem;

/** approvals/<id>.json: what needs approval in one design system release. */
export interface ApprovalSet {
  id: string;
  title: string;
  version?: string;
  /** YYYY-MM-DD. */
  created: string;
  /** The markdown list the set was written from, if any. */
  source?: string;
  intro?: string;
  groups: ApprovalGroup[];
  items: ApprovalItem[];
}

/** One saved answer. The server stamps `at`. */
export interface Answer {
  verdict: Verdict;
  /** A question's chosen option. */
  option?: string;
  /** The owner's own words. */
  note?: string;
  at: string;
}

/** approvals/<id>.answers.json. Written only by the tool. */
export interface AnswersFile {
  id: string;
  updated?: string;
  answers: Record<string, Answer>;
}

/** What the page posts for one item: POST /approvals/<id>/answer, or a list to /answer-many. */
export interface AnswerInput {
  itemId: string;
  verdict: Verdict;
  option?: string;
  note?: string;
}

/** One line of GET /approvals/: a set and how far its answers have gone. */
export interface SetSummary {
  id: string;
  title: string;
  version?: string;
  created?: string;
  total: number;
  answered: number;
  /** What is wrong with the file, when it cannot be used yet. */
  problems?: string[];
}
