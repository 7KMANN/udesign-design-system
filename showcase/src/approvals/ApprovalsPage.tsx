import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import { Check, ChevronLeft, ChevronRight, OctagonAlert } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChoiceGroup } from '@/components/ui/choice-group';
import { choiceKeyTarget } from '@/components/ui/choice-group-core';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Field, FieldLabel } from '@/components/ui/field';
import { Kbd } from '@/components/ui/kbd';
import { NativeSelect } from '@/components/ui/native-select';
import { Pressable } from '@/components/ui/pressable';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/toaster';
import { HOLD_FALLBACK_MS, readDurationMs } from '@/components/ui/undo-core';
import { useShortcut } from '@/components/ui/use-shortcut';
import { AddressFrame } from '../App';
import type { Answer, AnswerInput, AnswersFile, ApprovalItem, ApprovalSet, FrameView, QuestionItem, SetSummary, Verdict } from './types';
import { NOTE_MAX, checkSet, countAnswered, groupApprovals, readAnswers, recommendedOf, viewsOf } from './validate';
import './approvals.css';

// The approval tool (ECH-527, docs/superpowers/specs/2026-12-15-approval-tool-design.md): the owner
// approves a design system release one item at a time, in live frames, and every answer saves at once
// into approvals/<id>.answers.json. ?approve lists the sets; ?approve=<id> opens one.
//
// An operations screen, phone first: the Recommended option is chosen before he looks, so one tap on
// Approve takes it; the buttons sit in a bar at the foot of the screen, in thumb reach; under 768px
// the frames show one at a time. On a desk: A approves, N needs a change, L later, Left and Right
// move. The feedback floor: every button presses (the registry's), the one that saves shows its own
// wait (Button pending), "Saved" shows in the bar and is said to a screen reader, and a failure keeps
// the answer on screen with a Retry.

const VIEW_LABEL: Record<FrameView, string> = { light: 'Light', dark: 'Dark', phone: 'Phone' };
const VERDICT_LABEL: Record<Verdict, string> = { approved: 'Approved', change: 'Needs a change', later: 'Later' };
const VERDICT_TONE = { approved: 'success', change: 'warning', later: 'neutral' } as const;
const KIND_LABEL: Record<ApprovalItem['kind'], string> = { change: 'Change', question: 'Question', batch: 'Nothing to see' };
const THEME: 'light' | 'dark' = new URLSearchParams(window.location.search).get('theme') === 'dark' ? 'dark' : 'light';
const NARROW = '(max-width: 767.98px)';

/** Under 768px: one frame at a time, the bar in two rows. */
function useNarrow(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      if (typeof window.matchMedia !== 'function') return () => undefined;
      const query = window.matchMedia(NARROW);
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    },
    () => (typeof window.matchMedia === 'function' ? window.matchMedia(NARROW).matches : false),
  );
}

async function request<T>(url: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, body === undefined ? { cache: 'no-store' } : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  } catch {
    throw new Error('The showcase server does not answer. Is it still running?');
  }
  const data = (await response.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!response.ok || data === null) throw new Error(data?.error ?? `The server answered ${response.status}.`);
  return data;
}

/** The look of the tool's document: operations, set once on the root (AGENTS.md rule 6). */
function useRootLook(title: string) {
  useLayoutEffect(() => {
    // design-ok: the approval tool is an operations screen; this route sets the profile once.
    document.documentElement.dataset.design = 'operations';
    document.documentElement.dataset.theme = THEME;
  }, []);
  useEffect(() => {
    document.title = title;
  }, [title]);
}

export default function ApprovalsPage({ id }: { id: string }) {
  useRootLook(id ? `Approve: ${id}` : 'Approvals');
  return id ? <SetLoader id={id} /> : <SetList />;
}

// ---------------------------------------------------------------------------------------------
// ?approve: the sets

function SetList() {
  const [state, setState] = useState<{ sets?: SetSummary[]; error?: string }>({});
  const load = useCallback(() => {
    setState({});
    request<SetSummary[]>('/approvals/').then(
      (sets) => setState({ sets }),
      (error: Error) => setState({ error: error.message }),
    );
  }, []);
  useEffect(load, [load]);

  return (
    <main className="mx-auto grid w-full max-w-3xl gap-4 px-4 py-6 md:px-6">
      <h1 className="ud-h1 m-0">Approvals</h1>
      <p className="m-0 text-[var(--muted-foreground)]">One per design system release. Pick one to answer.</p>
      {state.error ? (
        <EmptyState cause="error" lang="en" description={state.error} onRetry={load} />
      ) : !state.sets ? (
        <p role="status" className="m-0">
          Loading the approvals
        </p>
      ) : state.sets.length === 0 ? (
        <EmptyState cause="nothing-yet" lang="en" title="No approvals yet" description="approvals/README.md says how to write one." />
      ) : (
        <ul className="m-0 grid list-none gap-2 p-0" aria-label="Approvals">
          {state.sets.map((set) => (
            <li key={set.id}>
              <Pressable asChild className="grid gap-2 rounded-[var(--radius-lg)] bg-[var(--card)] p-4 text-[var(--card-foreground)]">
                <a href={`?approve=${encodeURIComponent(set.id)}`} data-testid="approve-set">
                  <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="ud-h3">{set.title}</span>
                    <span className="text-[length:var(--text-sm)] text-[var(--muted-foreground)]">{[set.version, set.created].filter(Boolean).join(', ')}</span>
                  </span>
                  {set.problems ? (
                    <span className="grid gap-1">
                      <Badge tone="warning" variant="icon">
                        Needs fixing before it can be answered
                      </Badge>
                      <span className="text-[length:var(--text-sm)] text-[var(--muted-foreground)]">{set.problems.slice(0, 3).join(' ')}</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-3">
                      <Progress className="flex-1" value={set.answered} max={set.total} label={`${set.title}: answered`} valueText={`${set.answered} of ${set.total} answered`} />
                      <span className="shrink-0 text-[length:var(--text-sm)] [font-variant-numeric:tabular-nums]">
                        {set.answered} of {set.total}
                      </span>
                    </span>
                  )}
                </a>
              </Pressable>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

// ---------------------------------------------------------------------------------------------
// ?approve=<id>: one set

function SetLoader({ id }: { id: string }) {
  const [state, setState] = useState<{ set?: ApprovalSet; answers?: Record<string, Answer>; error?: string; problems?: string[] }>({});
  const load = useCallback(() => {
    setState({});
    Promise.all([request<unknown>(`/approvals/${encodeURIComponent(id)}.json`), request<unknown>(`/approvals/${encodeURIComponent(id)}.answers.json`)]).then(
      ([raw, answers]) => {
        const { set, problems } = checkSet(raw);
        if (!set) setState({ error: `${id}.json needs fixing before it can be answered.`, problems });
        else setState({ set, answers: readAnswers(answers, id).answers });
      },
      (error: Error) => setState({ error: error.message }),
    );
  }, [id]);
  useEffect(load, [load]);

  if (state.set && state.answers) return <SetView set={state.set} initialAnswers={state.answers} />;
  if (state.error) {
    return (
      <main className="mx-auto grid w-full max-w-3xl gap-4 px-4 py-6 md:px-6">
        <h1 className="ud-h1 m-0">Approve: {id}</h1>
        {state.problems ? (
          <Alert tone="danger" icon>
            <AlertTitle>{state.error}</AlertTitle>
            <AlertDescription>
              <ul className="m-0 grid gap-1 ps-5">
                {state.problems.map((problem) => (
                  <li key={problem}>{problem}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        ) : (
          <EmptyState cause="error" lang="en" description={state.error} onRetry={load} />
        )}
        <AllApprovalsLink />
      </main>
    );
  }
  return (
    <main className="mx-auto grid w-full max-w-[90rem] gap-4 px-4 py-6 md:px-6" aria-busy="true">
      <p role="status" className="sr-only">
        Loading
      </p>
      <Skeleton className="h-8 w-2/3 max-w-md" />
      <Skeleton className="h-2 w-full" />
      <Skeleton className="h-[30rem] w-full" />
    </main>
  );
}

function AllApprovalsLink() {
  return (
    <Button asChild variant="link" size="compact" className="justify-self-start px-0">
      <a href="?approve">All approvals</a>
    </Button>
  );
}

type Spot = number | 'summary';
type Saving = Verdict | 'group' | null;
interface Status {
  tone: 'saved' | 'error';
  text: string;
  /** A new number for every save, so "Saved" twice in a row is said twice. */
  key: number;
}

function SetView({ set, initialAnswers }: { set: ApprovalSet; initialAnswers: Record<string, Answer> }) {
  const items = set.items;
  const [answers, setAnswers] = useState(initialAnswers);
  /** The next item with no answer after `from` (wrapping), or null when every item has one. */
  const nextOpen = useCallback(
    (from: number, within: Record<string, Answer>): number | null => {
      for (let step = 1; step <= items.length; step++) {
        const index = (from + step + items.length) % items.length;
        if (!within[items[index].id]) return index;
      }
      return null;
    },
    [items],
  );
  const [spot, setSpot] = useState<Spot>(() => nextOpen(-1, initialAnswers) ?? 'summary');
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [noteOpen, setNoteOpen] = useState(false);
  const [saving, setSaving] = useState<Saving>(null);
  const savingRef = useRef<Saving>(null);
  const [status, setStatus] = useState<Status | null>(null);
  const [frameView, setFrameView] = useState<FrameView>('light');
  const [groupOpen, setGroupOpen] = useState(false);
  const [groupError, setGroupError] = useState<string | null>(null);
  const narrow = useNarrow();
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const changeRef = useRef<HTMLButtonElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const statusKey = useRef(0);

  const item = spot === 'summary' ? null : items[spot];
  const answered = countAnswered(set, answers);
  const group = item ? set.groups.find((entry) => entry.id === item.group) : undefined;
  const groupItems = item ? items.filter((entry) => entry.group === item.group) : [];
  const groupOpenItems = groupItems.filter((entry) => !answers[entry.id]);
  // "Approve this group" shows on the group's first screen: its first item, or the first one with no
  // answer, where the group picker lands.
  const groupFirst = item !== null && (groupItems[0] === item || groupOpenItems[0] === item) && groupOpenItems.length > 1;

  // The toasts sit above the bar, never over Approve (--toaster-inset-bottom, as the press screen's).
  useLayoutEffect(() => {
    const bar = barRef.current;
    const style = document.documentElement.style;
    if (!bar) return;
    const observer = new ResizeObserver(() => style.setProperty('--toaster-inset-bottom', `${bar.offsetHeight}px`));
    observer.observe(bar);
    return () => {
      observer.disconnect();
      style.removeProperty('--toaster-inset-bottom');
    };
  }, []);

  const say = (tone: Status['tone'], text: string) => {
    statusKey.current += 1;
    setStatus({ tone, text, key: statusKey.current });
  };
  // "Saved" leaves after a few seconds; "Not saved" stays until the next try.
  useEffect(() => {
    if (status?.tone !== 'saved') return;
    // As long as a success toast stays (--toast-duration), read from the tokens.
    const stay = readDurationMs(document.documentElement, '--toast-duration', HOLD_FALLBACK_MS.toast);
    const timer = window.setTimeout(() => setStatus((current) => (current?.key === status.key ? null : current)), stay);
    return () => window.clearTimeout(timer);
  }, [status]);

  const go = (next: Spot, keepStatus = false) => {
    setSpot(next);
    setNoteOpen(false);
    if (!keepStatus) setStatus(null);
    window.scrollTo({ top: 0 });
  };

  const chosen = (question: QuestionItem) => choices[question.id] ?? answers[question.id]?.option ?? recommendedOf(question)?.value;

  /** Saves, then moves to the next item with no answer. A failure keeps the answer on screen and offers Retry. */
  const save = async (inputs: AnswerInput[], which: Exclude<Saving, null>, from: number): Promise<boolean> => {
    if (savingRef.current) return false;
    savingRef.current = which;
    setSaving(which);
    try {
      const file = await request<AnswersFile>(
        inputs.length === 1 ? `/approvals/${encodeURIComponent(set.id)}/answer` : `/approvals/${encodeURIComponent(set.id)}/answer-many`,
        inputs.length === 1 ? inputs[0] : { answers: inputs },
      );
      const next = readAnswers(file, set.id).answers;
      setAnswers(next);
      say('saved', 'Saved');
      go(nextOpen(from, next) ?? 'summary', true);
      return true;
    } catch (error) {
      const message = (error as Error).message;
      say('error', 'Not saved');
      if (which !== 'group') {
        toast.error('Not saved', {
          description: message,
          action: { label: 'Retry', onClick: () => void save(inputs, which, from) },
        });
      } else {
        setGroupError(message);
      }
      return false;
    } finally {
      savingRef.current = null;
      setSaving(null);
    }
  };

  const approve = () => {
    if (!item || spot === 'summary' || noteOpen) return;
    const input: AnswerInput = { itemId: item.id, verdict: 'approved' };
    if (item.kind === 'question') input.option = chosen(item);
    void save([input], 'approved', spot);
  };
  const later = () => {
    if (!item || spot === 'summary') return;
    void save([{ itemId: item.id, verdict: 'later' }], 'later', spot);
  };
  const openNote = () => {
    if (!item) return;
    setStatus(null);
    setNoteOpen(true);
    setNotes((value) => (item.id in value ? value : { ...value, [item.id]: answers[item.id]?.note ?? '' }));
  };
  const closeNote = () => {
    setNoteOpen(false);
    requestAnimationFrame(() => changeRef.current?.focus());
  };
  const saveNote = () => {
    if (!item || spot === 'summary') return;
    const input: AnswerInput = { itemId: item.id, verdict: 'change', note: notes[item.id] ?? '' };
    if (item.kind === 'question') input.option = chosen(item);
    void save([input], 'change', spot);
  };
  const step = (by: 1 | -1) => {
    if (spot === 'summary') {
      if (by === -1) go(items.length - 1);
      return;
    }
    const next = spot + by;
    if (next < 0) return;
    go(next >= items.length ? 'summary' : next);
  };
  const approveGroup = async () => {
    if (!item) return;
    setGroupError(null);
    const ok = await save(groupApprovals(set, item.group, answers), 'group', spot === 'summary' ? -1 : spot);
    if (ok) setGroupOpen(false);
  };

  useEffect(() => {
    if (noteOpen) noteRef.current?.focus();
  }, [noteOpen]);

  // Keys on a desk. useShortcut never fires while typing in a field, in a dialog, or with a modifier.
  const keysOn = !groupOpen;
  useShortcut('a', approve, { enabled: keysOn && Boolean(item) && !noteOpen });
  useShortcut('n', () => (item && !noteOpen ? openNote() : false), { enabled: keysOn && Boolean(item) });
  useShortcut('l', later, { enabled: keysOn && Boolean(item) && !noteOpen });
  useShortcut('ArrowLeft', () => step(-1), { enabled: keysOn });
  useShortcut('ArrowRight', () => step(1), { enabled: keysOn });

  const question = item?.kind === 'question' ? item : null;
  const recommendedChosen = question ? chosen(question) === recommendedOf(question)?.value : false;
  const approveLabel = question ? (recommendedChosen ? 'Approve recommended' : 'Approve choice') : 'Approve';
  const position = spot === 'summary' ? 'Summary' : `${spot + 1} of ${items.length}`;

  return (
    <div className="flex min-h-svh flex-col bg-[var(--background)] text-[var(--foreground)]">
      <header className="border-b border-[var(--border)] bg-[var(--card)] px-4 py-4 md:px-6">
        <div className="mx-auto grid w-full max-w-[90rem] gap-3">
          <AllApprovalsLink />
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="ud-h1 m-0">{set.title}</h1>
            {set.version ? <span className="text-[var(--muted-foreground)]">{set.version}</span> : null}
          </div>
          {set.intro ? <p className="m-0 max-w-[72ch] text-[var(--muted-foreground)]">{set.intro}</p> : null}
          <div className="flex items-center gap-3">
            <Progress className="flex-1" value={answered} max={items.length} label="Answered" valueText={`${answered} of ${items.length} answered`} />
            <span className="shrink-0 text-[length:var(--text-sm)] [font-variant-numeric:tabular-nums]" data-testid="approve-progress">
              {answered} of {items.length} answered
            </span>
          </div>
          <GroupPicker set={set} answers={answers} current={item?.group ?? ''} onPick={(groupId) => {
            const inGroup = items.map((entry, index) => ({ entry, index })).filter(({ entry }) => entry.group === groupId);
            const target = inGroup.find(({ entry }) => !answers[entry.id]) ?? inGroup[0];
            if (target) go(target.index);
          }} onSummary={() => go('summary')} />
        </div>
      </header>

      <main className="flex-1 px-4 py-6 md:px-6">
        <div className="mx-auto grid w-full max-w-[90rem] gap-6">
          {item ? (
            <article className="grid gap-6" aria-labelledby="approve-item-title" data-testid="approve-item" data-item={item.id}>
              <div className="grid gap-3">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <p className="m-0 text-[length:var(--text-sm)] text-[var(--muted-foreground)]">
                    {group?.title ?? item.group}, {groupItems.indexOf(item) + 1} of {groupItems.length}
                    {', '}
                    {KIND_LABEL[item.kind]}
                  </p>
                  {groupFirst ? (
                    <GroupDialog
                      open={groupOpen}
                      onOpenChange={(open) => {
                        if (!open && saving === 'group') return;
                        setGroupError(null);
                        setGroupOpen(open);
                      }}
                      title={group?.title ?? item.group}
                      items={groupOpenItems}
                      pending={saving === 'group'}
                      error={groupError}
                      onConfirm={() => void approveGroup()}
                    />
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <h2 id="approve-item-title" className="ud-h2 m-0 max-w-[60ch]">
                    {item.title}
                  </h2>
                  {answers[item.id] ? (
                    <Badge tone={VERDICT_TONE[answers[item.id].verdict]} data-testid="approve-verdict">
                      {VERDICT_LABEL[answers[item.id].verdict]}
                    </Badge>
                  ) : null}
                </div>
                <p className="m-0 max-w-[72ch]">{item.what}</p>
                {item.try ? (
                  <p className="m-0 max-w-[72ch]">
                    <strong className="font-semibold">Try: </strong>
                    {item.try}
                  </p>
                ) : null}
                {answers[item.id]?.note ? (
                  <p className="m-0 max-w-[72ch] text-[var(--muted-foreground)]">Your note: {answers[item.id].note}</p>
                ) : null}
                {item.records?.length ? <p className="m-0 text-[length:var(--text-sm)] text-[var(--muted-foreground)]">Records: {item.records.join(', ')}</p> : null}
              </div>

              {question ? (
                <section className="grid gap-3" aria-labelledby="approve-options-title">
                  <h3 id="approve-options-title" className="ud-h3 m-0">
                    Options
                  </h3>
                  <OptionRows
                    item={question}
                    value={chosen(question) ?? ''}
                    labelledBy="approve-options-title"
                    onChange={(value) => setChoices((current) => ({ ...current, [question.id]: value }))}
                  />
                </section>
              ) : null}

              {item.page ? <Frames key={item.id} item={item} narrow={narrow} view={frameView} onView={setFrameView} /> : null}

              {item.images?.length ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {item.images.map((image) => (
                    <figure key={image.src} className="m-0 grid gap-2">
                      <img src={`/approvals/${image.src}`} alt={`${item.title}: ${image.label}`} className="block h-auto w-full rounded-[var(--radius)] border border-[var(--border)]" />
                      <figcaption className="flex items-center gap-3 text-[length:var(--text-sm)]">
                        <span>{image.label}</span>
                        <Button asChild variant="link" size="compact" className="px-0">
                          <a href={`/approvals/${image.src}`} target="_blank" rel="noreferrer">
                            Full size
                          </a>
                        </Button>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              ) : null}

              {item.kind === 'batch' ? (
                <section className="grid gap-3" aria-labelledby="approve-lines-title">
                  <h3 id="approve-lines-title" className="ud-h3 m-0">
                    What it holds
                  </h3>
                  <ul className="m-0 grid max-w-[72ch] gap-1 ps-5">
                    {item.lines.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </article>
          ) : (
            <Summary set={set} answers={answers} onOpen={(index) => go(index)} />
          )}
        </div>
      </main>

      {/* The bar: sticky at the foot, in thumb reach on a phone, clear of the home indicator. A
          landmark of its own, so a screen reader finds the answers from anywhere. */}
      <section ref={barRef} aria-label="Answer" data-testid="approve-bar" className="sticky bottom-0 z-[1] border-t border-[var(--border)] bg-[var(--card)] px-4 pt-3 pb-[max(var(--space-3),var(--safe-area-bottom))] md:px-6">
        <div className={`approve-bar mx-auto w-full max-w-[90rem]${noteOpen && item ? ' approve-bar--note' : ''}`}>
          {noteOpen && item ? (
            <Field className="approve-bar-note">
              <FieldLabel htmlFor="approve-note">What should change?</FieldLabel>
              <Textarea
                id="approve-note"
                ref={noteRef}
                rows={3}
                maxLength={NOTE_MAX}
                value={notes[item.id] ?? ''}
                onChange={(event) => {
                  const text = event.target.value;
                  setNotes((value) => ({ ...value, [item.id]: text }));
                }}
                onKeyDown={(event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
                  if (event.key === 'Escape') {
                    event.preventDefault();
                    closeNote();
                  }
                  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                    event.preventDefault();
                    saveNote();
                  }
                }}
              />
            </Field>
          ) : null}

          <Button variant="outline" className="approve-bar-prev" onClick={() => step(-1)} disabled={spot === 0} aria-keyshortcuts="ArrowLeft">
            <ChevronLeft aria-hidden="true" />
            <span className="max-md:sr-only">Previous</span>
          </Button>
          <Button variant="outline" className="approve-bar-next" onClick={() => step(1)} disabled={spot === 'summary'} aria-keyshortcuts="ArrowRight">
            <span className="max-md:sr-only">Next</span>
            <ChevronRight aria-hidden="true" />
          </Button>

          <p className="approve-bar-meta m-0 flex min-w-0 items-center text-[length:var(--text-sm)]">
            <span className="[font-variant-numeric:tabular-nums]">{position}</span>
            {/* The live region stays in the page, empty until a save; its words carry the margin (D-51). */}
            <span role="status" data-testid="approve-status">
              {status ? (
                <span key={status.key} className={`ms-3 inline-flex items-center gap-1 ${status.tone === 'error' ? 'text-[var(--tone-danger-foreground)]' : 'text-[var(--muted-foreground)]'}`}>
                  {status.tone === 'error' ? <OctagonAlert aria-hidden="true" className="size-4" /> : <Check aria-hidden="true" className="size-4" />}
                  {status.text}
                </span>
              ) : null}
            </span>
          </p>

          {item ? (
            <>
              <div className="approve-bar-more">
                {noteOpen ? (
                  <Button variant="secondary" className="col-span-2" onClick={closeNote}>
                    Cancel
                  </Button>
                ) : (
                  <>
                    <Button ref={changeRef} variant="secondary" onClick={openNote} aria-keyshortcuts="N">
                      Needs a change
                      <Kbd className="hidden pointer-fine:md:inline-flex">N</Kbd>
                    </Button>
                    <Button variant="secondary" onClick={later} pending={saving === 'later'} aria-keyshortcuts="L">
                      Later
                      <Kbd className="hidden pointer-fine:md:inline-flex">L</Kbd>
                    </Button>
                  </>
                )}
              </div>
              {noteOpen ? (
                <Button className="approve-bar-main" onClick={saveNote} pending={saving === 'change'}>
                  Save note
                </Button>
              ) : (
                <Button className="approve-bar-main" onClick={approve} pending={saving === 'approved'} aria-keyshortcuts="A" data-testid="approve-main">
                  {approveLabel}
                  <Kbd className="hidden pointer-fine:md:inline-flex">A</Kbd>
                </Button>
              )}
            </>
          ) : answered < items.length ? (
            <Button className="approve-bar-main" onClick={() => go(nextOpen(-1, answers) ?? 0)} data-testid="approve-main">
              Continue, {items.length - answered} left
            </Button>
          ) : null}
        </div>
      </section>
    </div>
  );
}

function GroupPicker({
  set,
  answers,
  current,
  onPick,
  onSummary,
}: {
  set: ApprovalSet;
  answers: Record<string, Answer>;
  current: string;
  onPick: (groupId: string) => void;
  onSummary: () => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-wrap items-end gap-3">
      <Field className="min-w-0 flex-1 md:max-w-sm">
        <FieldLabel htmlFor={id}>Group</FieldLabel>
        <NativeSelect id={id} value={current} onChange={(event) => event.target.value && onPick(event.target.value)}>
          {current === '' ? (
            <option value="" hidden>
              Pick a group
            </option>
          ) : null}
          {set.groups.map((group) => {
            const inGroup = set.items.filter((item) => item.group === group.id);
            const done = inGroup.filter((item) => answers[item.id]).length;
            return (
              <option key={group.id} value={group.id}>
                {`${group.title} (${done} of ${inGroup.length})`}
              </option>
            );
          })}
        </NativeSelect>
      </Field>
      <Button variant="ghost" onClick={onSummary}>
        Summary
      </Button>
    </div>
  );
}

function GroupDialog({
  open,
  onOpenChange,
  title,
  items,
  pending,
  error,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  items: ApprovalItem[];
  pending: boolean;
  error: string | null;
  onConfirm: () => void;
}) {
  const statement = `Approve ${items.length} items`;
  const confirmRef = useRef<HTMLButtonElement>(null);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="secondary" size="compact">
          Approve this group
        </Button>
      </DialogTrigger>
      {/* The dialog is the check: Enter on open approves, Escape or Cancel goes back. */}
      <DialogContent
        size="md"
        hideClose
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          confirmRef.current?.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle>{statement}</DialogTitle>
          <DialogDescription>Every item in "{title}" with no answer yet. Questions take their recommended option.</DialogDescription>
        </DialogHeader>
        <ul
          className="m-0 grid max-h-[40svh] gap-1 overflow-y-auto rounded-[var(--radius)] ps-5 focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)]"
          tabIndex={0}
          aria-label="The items"
        >
          {items.map((entry) => (
            <li key={entry.id}>{entry.title}</li>
          ))}
        </ul>
        {error ? (
          <Alert tone="danger" icon live="assertive">
            <AlertTitle>Not saved</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}
        <DialogFooter>
          <Button variant="outline" aria-disabled={pending || undefined} onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button ref={confirmRef} pending={pending} onClick={onConfirm}>
            {statement}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/**
 * The frames: the item's page live, through the showcase's own DeviceFrame (?embed=1). On a desk
 * every view side by side; under 768px one at a time, with a Light / Dark / Phone switch that posts
 * the theme and width into the one running frame.
 */
function Frames({ item, narrow, view, onView }: { item: ApprovalItem; narrow: boolean; view: FrameView; onView: (view: FrameView) => void }) {
  const views = viewsOf(item);
  const page = item.page ?? '';
  const shown = views.includes(view) ? view : views[0];
  if (narrow) {
    return (
      <section className="approve-frames approve-frames--one grid gap-3" aria-label="Live page">
        {views.length > 1 ? (
          <ChoiceGroup
            variant="segmented"
            aria-label="Frame"
            className="justify-self-start"
            choices={views.map((entry) => ({ value: entry, label: VIEW_LABEL[entry] }))}
            value={shown}
            onValueChange={(value) => onView(value as FrameView)}
          />
        ) : null}
        <AddressFrame
          address={page}
          theme={shown === 'dark' ? 'dark' : 'light'}
          viewport={shown === 'phone' ? 'mobile' : 'desktop'}
          title={`${item.title}: ${VIEW_LABEL[shown]}`}
          testId="approve-frame"
        />
        <OpenPage page={page} theme={shown === 'dark' ? 'dark' : 'light'} />
      </section>
    );
  }
  const columns = views.map((entry) => (entry === 'phone' ? 'minmax(0, 1fr)' : 'minmax(0, 2fr)')).join(' ');
  return (
    <section className="grid gap-3" aria-label="Live page">
      <div className="approve-frames grid gap-4" style={{ gridTemplateColumns: columns } as CSSProperties}>
        {views.map((entry) => (
          <figure key={entry} className="m-0 grid min-w-0 content-start gap-2">
            <figcaption className="text-[length:var(--text-sm)] font-medium">{entry === 'phone' ? 'Phone, 375px' : VIEW_LABEL[entry]}</figcaption>
            <AddressFrame
              address={page}
              theme={entry === 'dark' ? 'dark' : 'light'}
              viewport={entry === 'phone' ? 'mobile' : 'desktop'}
              title={`${item.title}: ${VIEW_LABEL[entry]}`}
              testId="approve-frame"
            />
          </figure>
        ))}
      </div>
      <OpenPage page={page} theme="light" />
    </section>
  );
}

function OpenPage({ page, theme }: { page: string; theme: 'light' | 'dark' }) {
  const href = theme === 'dark' ? (/(^|[?&])theme=/.test(page) ? page.replace(/((?:^|[?&])theme=)[^&]*/, '$1dark') : `${page}&theme=dark`) : page;
  return (
    <Button asChild variant="link" size="compact" className="justify-self-start px-0">
      <a href={`/${href}`} target="_blank" rel="noreferrer">
        Open the page
      </a>
    </Button>
  );
}

/**
 * A question's options. DS-GAP: option rows with a second line (ChoiceGroup's rows hold a label and a
 * short figure, not the sentence each option is chosen by; DESIGN.md "Choosing one of a few"). The keys
 * are ChoiceGroup's own (choiceKeyTarget: one Tab stop, the arrows move and choose, Home and End), the
 * row is the registry's Pressable, the look its rows' tokens.
 */
function OptionRows({
  item,
  value,
  labelledBy,
  onChange,
}: {
  item: QuestionItem;
  value: string;
  labelledBy: string;
  onChange: (value: string) => void;
}) {
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const base = useId();
  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const at = item.options.findIndex((option) => buttons.current.get(option.value) === event.target);
    const target = choiceKeyTarget(event, at, item.options.length);
    if (target === null) return;
    // Handled here: the page's Left and Right never see an arrow the group took.
    event.preventDefault();
    event.stopPropagation();
    const next = item.options[target];
    buttons.current.get(next.value)?.focus();
    onChange(next.value);
  };
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} onKeyDown={onKeyDown} className="grid max-w-[72ch] gap-2" data-testid="approve-options">
      {item.options.map((option, index) => {
        const checked = option.value === value;
        const descriptionId = `${base}-${index}-description`;
        // Its whole name in one string: as several spans, a browser reads "Words aloneRecommended".
        const name = [option.label, option.recommended ? 'Recommended' : null, option.asBuilt ? 'as built' : null].filter(Boolean).join(', ');
        return (
          <Pressable
            key={option.value}
            ref={(element) => {
              if (element) buttons.current.set(option.value, element);
              else buttons.current.delete(option.value);
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={name}
            aria-describedby={option.description ? descriptionId : undefined}
            tabIndex={checked || (!value && index === 0) ? 0 : -1}
            onClick={() => onChange(option.value)}
            className="group flex items-start gap-3 rounded-[var(--radius)] border border-[var(--border-strong)] bg-[var(--card)] px-3 py-3 text-[var(--card-foreground)] aria-checked:border-[var(--interactive-selected-border)] aria-checked:bg-[var(--interactive-selected)] aria-checked:text-[var(--interactive-selected-foreground)] aria-checked:ring-1 aria-checked:ring-inset aria-checked:ring-[var(--interactive-selected-border)]"
          >
            <span aria-hidden="true" className="mt-0.5 size-4 shrink-0 rounded-full border-2 border-[var(--border-strong)] group-aria-checked:border-[5px] group-aria-checked:border-[var(--interactive-selected-border)]" />
            <span className="grid min-w-0 flex-1 gap-1">
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-semibold [overflow-wrap:anywhere]">{option.label}</span>
                {option.recommended ? <Badge tone="info">Recommended</Badge> : null}
                {option.asBuilt ? <span className="text-[length:var(--text-sm)]">As built</span> : null}
              </span>
              {option.description ? (
                <span id={descriptionId} className="text-[length:var(--text-sm)] [overflow-wrap:anywhere]">
                  {option.description}
                </span>
              ) : null}
            </span>
          </Pressable>
        );
      })}
    </div>
  );
}

function Summary({ set, answers, onOpen }: { set: ApprovalSet; answers: Record<string, Answer>; onOpen: (index: number) => void }) {
  const indexed = useMemo(() => set.items.map((item, index) => ({ item, index })), [set.items]);
  const by = (verdict: Verdict | null) => indexed.filter(({ item }) => (verdict ? answers[item.id]?.verdict === verdict : !answers[item.id]));
  const lists: Array<{ title: string; rows: typeof indexed; note?: boolean }> = [
    { title: 'Needs a change', rows: by('change'), note: true },
    { title: 'Later', rows: by('later') },
    { title: 'Not answered', rows: by(null) },
  ];
  const counts: Array<[string, number]> = [
    ['Approved', by('approved').length],
    ['Needs a change', lists[0].rows.length],
    ['Later', lists[1].rows.length],
    ['Not answered', lists[2].rows.length],
  ];
  return (
    <section className="grid max-w-3xl gap-6" aria-labelledby="approve-summary-title" data-testid="approve-summary">
      <h2 id="approve-summary-title" className="ud-h2 m-0">
        Summary
      </h2>
      <dl className="m-0 grid grid-cols-2 gap-4 md:grid-cols-4">
        {counts.map(([label, count]) => (
          <div key={label} className="grid gap-1 rounded-[var(--radius-lg)] bg-[var(--card)] p-4">
            <dt className="text-[length:var(--text-sm)] text-[var(--muted-foreground)]">{label}</dt>
            <dd className="ud-h2 m-0 [font-variant-numeric:tabular-nums]">{count}</dd>
          </div>
        ))}
      </dl>
      {lists.map((list) =>
        list.rows.length ? (
          <SummaryList key={list.title} title={list.title}>
            {list.rows.map(({ item, index }) => (
              <li key={item.id}>
                <Pressable onClick={() => onOpen(index)} className="grid gap-1 rounded-[var(--radius)] px-3 py-2">
                  <span className="font-medium">{item.title}</span>
                  {list.note && answers[item.id]?.note ? <span className="text-[length:var(--text-sm)] text-[var(--muted-foreground)]">{answers[item.id].note}</span> : null}
                </Pressable>
              </li>
            ))}
          </SummaryList>
        ) : null,
      )}
      <p className="m-0 text-[length:var(--text-sm)] text-[var(--muted-foreground)]">Every answer is saved in approvals/{set.id}.answers.json.</p>
    </section>
  );
}

function SummaryList({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section className="grid gap-2" aria-labelledby={id}>
      <h3 id={id} className="ud-h3 m-0">
        {title}
      </h3>
      <ul className="m-0 grid list-none gap-1 p-0">{children}</ul>
    </section>
  );
}
