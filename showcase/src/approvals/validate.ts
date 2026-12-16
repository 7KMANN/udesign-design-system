import type { Answer, AnswerInput, AnswersFile, ApprovalItem, ApprovalOption, ApprovalSet, FrameView, QuestionItem, Verdict } from './types';

// The rules of the approval tool's files, in one place: the page reads a set through checkSet, the
// server (server.ts) refuses an answer checkAnswer refuses and merges with mergeAnswers, and
// tests/components/approvals-validate.test.ts holds every file in approvals/ to checkSet. No React and
// no Node here, so the browser and the dev server run the same code.

/** A set's id, which is also its file name: lowercase letters, digits and hyphens. */
export const SET_ID = /^[a-z0-9][a-z0-9-]{0,63}$/;
export const KINDS = ['change', 'question', 'batch'] as const;
export const VIEWS: readonly FrameView[] = ['light', 'dark', 'phone'];
export const VERDICTS: readonly Verdict[] = ['approved', 'change', 'later'];
/** The longest note the server keeps. */
export const NOTE_MAX = 4000;
/** The most answers one answer-many may carry. */
export const MANY_MAX = 500;
const IMAGE = /\.(png|jpe?g|webp|gif|svg)$/i;
// Built from its code, so this file never holds the character the rule bans (DESIGN.md ban 14).
const EM_DASH = String.fromCharCode(0x2014);

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const isText = (value: unknown): value is string => typeof value === 'string' && value.trim() !== '';

/** The frames an item shows: its own list, or light, dark and phone. */
export function viewsOf(item: Pick<ApprovalItem, 'views'>): FrameView[] {
  return item.views && item.views.length ? item.views : [...VIEWS];
}

/** A question's recommended option: the first, by the rules. */
export function recommendedOf(item: QuestionItem): ApprovalOption | undefined {
  return item.options.find((option) => option.recommended);
}

/** Every string in a value, with where it sits ("items[3].what"). */
function strings(value: unknown, at: string, out: Array<[string, string]>): Array<[string, string]> {
  if (typeof value === 'string') out.push([at, value]);
  else if (Array.isArray(value)) value.forEach((entry, index) => strings(entry, `${at}[${index}]`, out));
  else if (isObject(value)) for (const [key, entry] of Object.entries(value)) strings(entry, at ? `${at}.${key}` : key, out);
  return out;
}

function checkItem(raw: unknown, index: number, setId: string, groups: Set<string>, problems: string[]): void {
  if (!isObject(raw)) {
    problems.push(`items[${index}] is not an object.`);
    return;
  }
  const name = isText(raw.id) ? raw.id : `items[${index}]`;
  const say = (text: string) => problems.push(`${name}: ${text}`);
  if (!isText(raw.id)) problems.push(`items[${index}] has no id.`);
  if (!isText(raw.group)) say('no group.');
  else if (!groups.has(raw.group)) say(`its group "${raw.group}" is not in groups.`);
  if (!KINDS.includes(raw.kind as (typeof KINDS)[number])) say(`kind must be change, question or batch, not ${JSON.stringify(raw.kind)}.`);
  if (!isText(raw.title)) say('no title.');
  if (!isText(raw.what)) say('no "what": one plain sentence on what changed.');
  if (raw.try !== undefined && !isText(raw.try)) say('"try" must be a sentence.');
  if (raw.records !== undefined && (!Array.isArray(raw.records) || !raw.records.every(isText))) say('records must be a list of record names.');
  if (raw.page !== undefined) {
    if (typeof raw.page !== 'string' || !raw.page.startsWith('?')) say('page must be a showcase address starting with "?".');
    else {
      const params = new URLSearchParams(raw.page);
      if (!params.has('page') && !params.has('component')) say('page must name a page (page=) or a component (component=).');
      if (params.has('embed') || params.has('approve')) say('page must not hold embed= or approve=: the tool adds what the frames need.');
    }
  }
  if (raw.views !== undefined) {
    const views = raw.views;
    if (!Array.isArray(views) || !views.length || !views.every((view) => VIEWS.includes(view as FrameView)) || new Set(views).size !== views.length) {
      say('views must list light, dark or phone, each once.');
    }
    if (raw.page === undefined) say('views need a page to show.');
  }
  if (raw.images !== undefined) {
    if (!Array.isArray(raw.images) || !raw.images.length) say('images must be a list.');
    else
      raw.images.forEach((image, at) => {
        if (!isObject(image) || !isText(image.src) || !isText(image.label)) {
          say(`images[${at}] needs a src and a label.`);
          return;
        }
        const src = image.src;
        if (!src.startsWith(`${setId}/`) || src.includes('..') || src.includes('\\') || !IMAGE.test(src)) {
          say(`images[${at}].src must be a picture in approvals/${setId}/ (png, jpg, webp, gif or svg), such as "${setId}/before.png".`);
        }
      });
  }
  if (raw.kind === 'change' && raw.page === undefined && raw.images === undefined) say('a change needs a page or images to show.');
  if (raw.kind === 'question') {
    const options = raw.options;
    if (!Array.isArray(options) || options.length < 2 || options.length > 5) {
      say('a question needs 2 to 5 options.');
    } else {
      const values = new Set<string>();
      options.forEach((option, at) => {
        if (!isObject(option) || !isText(option.value) || !isText(option.label)) {
          say(`options[${at}] needs a value and a label.`);
          return;
        }
        if (values.has(option.value)) say(`two options share the value "${option.value}".`);
        values.add(option.value);
        if (option.description !== undefined && !isText(option.description)) say(`options[${at}].description must be a sentence.`);
        if (option.recommended !== undefined && typeof option.recommended !== 'boolean') say(`options[${at}].recommended must be true or false.`);
      });
      const recommended = options.filter((option) => isObject(option) && option.recommended === true).length;
      if (recommended !== 1) say(`a question needs exactly one recommended option (found ${recommended}).`);
      else if (!(isObject(options[0]) && options[0].recommended === true)) say('the recommended option must be listed first.');
    }
  } else if (raw.options !== undefined) {
    say('only a question has options.');
  }
  if (raw.kind === 'batch') {
    if (!Array.isArray(raw.lines) || !raw.lines.length || !raw.lines.every(isText)) say('a batch needs lines: one plain line per change.');
  } else if (raw.lines !== undefined) {
    say('only a batch has lines.');
  }
}

/**
 * Reads an approvals file. A set with any problem is not used: the page shows the problems and the
 * server refuses answers to it, so a mistake is fixed where it was made, before the owner sees it.
 */
export function checkSet(raw: unknown): { set: ApprovalSet | null; problems: string[] } {
  const problems: string[] = [];
  if (!isObject(raw)) return { set: null, problems: ['The file is not a JSON object.'] };
  if (typeof raw.id !== 'string' || !SET_ID.test(raw.id)) problems.push('id must be lowercase letters, digits and hyphens, and match the file name.');
  if (!isText(raw.title)) problems.push('No title.');
  if (typeof raw.created !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(raw.created)) problems.push('created must be a date, YYYY-MM-DD.');
  for (const key of ['version', 'source', 'intro'] as const) {
    if (raw[key] !== undefined && !isText(raw[key])) problems.push(`${key} must be text.`);
  }
  const groups = new Set<string>();
  if (!Array.isArray(raw.groups)) problems.push('groups must be a list of { id, title }.');
  else
    raw.groups.forEach((group, index) => {
      if (!isObject(group) || !isText(group.id) || !isText(group.title)) problems.push(`groups[${index}] needs an id and a title.`);
      else if (groups.has(group.id)) problems.push(`Two groups share the id "${group.id}".`);
      else groups.add(group.id);
    });
  if (!Array.isArray(raw.items) || !raw.items.length) problems.push('items must be a list with at least one item.');
  else {
    const ids = new Set<string>();
    raw.items.forEach((item, index) => {
      checkItem(item, index, typeof raw.id === 'string' ? raw.id : '', groups, problems);
      if (isObject(item) && isText(item.id)) {
        if (ids.has(item.id)) problems.push(`Two items share the id "${item.id}".`);
        ids.add(item.id);
      }
    });
  }
  for (const [at, text] of strings(raw, '', [])) {
    if (text.includes(EM_DASH)) problems.push(`${at} has an em dash: use a colon or a hyphen.`);
  }
  return { set: problems.length ? null : (raw as unknown as ApprovalSet), problems };
}

/** Checks one answer against the set. A refusal says what is wrong in one sentence. */
export function checkAnswer(set: ApprovalSet, raw: unknown): { answer: AnswerInput; problem?: undefined } | { answer?: undefined; problem: string } {
  if (!isObject(raw)) return { problem: 'An answer must be a JSON object: { itemId, verdict, option?, note? }.' };
  const { itemId, verdict, option, note } = raw;
  if (!isText(itemId)) return { problem: 'The answer names no item (itemId).' };
  const item = set.items.find((entry) => entry.id === itemId);
  if (!item) return { problem: `No item "${itemId}" in ${set.id}.` };
  if (!VERDICTS.includes(verdict as Verdict)) return { problem: `The verdict must be approved, change or later, not ${JSON.stringify(verdict)}.` };
  if (note !== undefined && typeof note !== 'string') return { problem: 'A note must be text.' };
  if (typeof note === 'string' && note.length > NOTE_MAX) return { problem: `A note holds at most ${NOTE_MAX} characters.` };
  if (option !== undefined && option !== null) {
    if (item.kind !== 'question') return { problem: `${itemId} is not a question: it has no options.` };
    if (typeof option !== 'string' || !item.options.some((entry) => entry.value === option)) {
      return { problem: `"${String(option)}" is not an option of ${itemId} (${item.options.map((entry) => entry.value).join(', ')}).` };
    }
  }
  if (item.kind === 'question' && verdict === 'approved' && (option === undefined || option === null)) {
    return { problem: `${itemId} is a question: approving it needs the chosen option.` };
  }
  const answer: AnswerInput = { itemId, verdict: verdict as Verdict };
  if (typeof option === 'string') answer.option = option;
  if (typeof note === 'string' && note.trim()) answer.note = note.trim();
  return { answer };
}

/** Reads an answers file leniently: an answer it cannot read is dropped, never the whole file. */
export function readAnswers(raw: unknown, id: string): AnswersFile {
  const answers: Record<string, Answer> = {};
  const source = isObject(raw) && isObject(raw.answers) ? raw.answers : {};
  for (const [itemId, value] of Object.entries(source)) {
    if (!isObject(value) || !VERDICTS.includes(value.verdict as Verdict)) continue;
    // The same order as mergeAnswers writes: what, which option, his words, when.
    answers[itemId] = {
      verdict: value.verdict as Verdict,
      ...(typeof value.option === 'string' ? { option: value.option } : {}),
      ...(typeof value.note === 'string' ? { note: value.note } : {}),
      at: typeof value.at === 'string' ? value.at : '',
    };
  }
  const file: AnswersFile = { id, answers };
  if (isObject(raw) && typeof raw.updated === 'string') file.updated = raw.updated;
  return file;
}

/**
 * The answers file after these answers, each stamped `at`. The set's order first, so the file reads
 * as the set does and a diff stays small; an answer to an item the set no longer has is kept, last.
 */
export function mergeAnswers(set: ApprovalSet, file: AnswersFile | null, inputs: AnswerInput[], at: string): AnswersFile {
  const merged: Record<string, Answer> = { ...(file?.answers ?? {}) };
  for (const input of inputs) {
    // In the order a person reads it: what, which option, his words, when.
    merged[input.itemId] = {
      verdict: input.verdict,
      ...(input.option !== undefined ? { option: input.option } : {}),
      ...(input.note !== undefined ? { note: input.note } : {}),
      at,
    };
  }
  const ordered: Record<string, Answer> = {};
  for (const item of set.items) if (merged[item.id]) ordered[item.id] = merged[item.id];
  for (const [itemId, answer] of Object.entries(merged)) if (!(itemId in ordered)) ordered[itemId] = answer;
  return { id: set.id, updated: at, answers: ordered };
}

/** How many of the set's items have an answer. */
export function countAnswered(set: Pick<ApprovalSet, 'items'>, answers: Record<string, Answer>): number {
  return set.items.filter((item) => Boolean(answers[item.id])).length;
}

/** The answers that approve a group in one tap: every item not answered yet, a question with its recommended option. */
export function groupApprovals(set: ApprovalSet, groupId: string, answers: Record<string, Answer>): AnswerInput[] {
  return set.items
    .filter((item) => item.group === groupId && !answers[item.id])
    .map((item) => (item.kind === 'question' ? { itemId: item.id, verdict: 'approved' as const, option: recommendedOf(item)?.value } : { itemId: item.id, verdict: 'approved' as const }));
}

/** The time with the machine's own offset, as people read it: 2026-12-15T21:10:00-05:00. */
export function localStamp(date: Date = new Date()): string {
  const pad = (value: number) => String(Math.trunc(value)).padStart(2, '0');
  const offset = -date.getTimezoneOffset();
  const sign = offset >= 0 ? '+' : '-';
  const zone = `${sign}${pad(Math.abs(offset) / 60)}:${pad(Math.abs(offset) % 60)}`;
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}${zone}`;
}
