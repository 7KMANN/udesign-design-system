// Wave 5 slice 3 (W5-18; D-111 and Δ-233 proposed): the job board. The queue's jobs as cards in their
// status columns, Draft quote to Picked up, on the registry's Board (W5-16):
// - "In production" is limited to 6, advisory, and sums its pieces; "Picked up" starts folded and
//   still takes drops at its top.
// - A card shows its title, its due date and its owner (Kaleb, labels: "E. Show less (Recommended)");
//   the rest is in the peek, docked beside the board from 1024px (the W4 Peek, JobPeekBody). The owner
//   is the queue row's Person, the avatar with the first name beside it (Kaleb, question 73: "Show the
//   first name beside it", D-64, D-104), in the meta line's small text; a narrow card cuts the name.
// - A move applies at once with an 8s Annuler that puts the card back where it was (Kaleb, Q3: "Apply
//   now, 8s Annuler toast (Recommended)"). The order in a column is the job's priority.
// - J and K listen on the page (keys="page"), so they keep moving the highlight from inside the peek,
//   which follows it; the peek's Previous and Next move the highlight with it.
// - The words are English, as the other ops pages.
import * as React from 'react';
import { CircleCheck, Factory, FilePen, Hourglass, Package, PackageCheck, Plus, Send, SquareArrowOutUpRight } from 'lucide-react';

import { AppShell, AppShellHeader, AppShellPane, AppShellPanes } from '@/components/ui/app-shell';
import { Board, BoardCard, BoardColumn, type BoardMove } from '@/components/ui/board';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { IconButton } from '@/components/ui/icon-button';
import { MenuItem } from '@/components/ui/menu';
import { useSidebarMode } from '@/components/ui/nav-item';
import { Peek, usePeek } from '@/components/ui/peek';
import { Picker, type PickerOption } from '@/components/ui/picker';
import { toast } from '@/components/ui/toaster';

import { DueDate, FAKE_DELAY, JobPeekBody, NUM, OpsPhoneNav, OpsSidebar, OpsSidebarToggle, Person, SMALL } from './OpsQueue';
import { ME, STATUS, STATUS_ORDER, getJobs, nextAction, openQueue, openRecord, quantity, saveJob, type Job, type StatusId, type ViewId } from './queue-data';
import './ops-board.css';

const ICON: Record<StatusId, React.ReactNode> = {
  draft: <FilePen />,
  'quote-sent': <Send />,
  'waiting-payment': <Hourglass />,
  'blanks-ordered': <Package />,
  'in-production': <Factory />,
  ready: <PackageCheck />,
  'picked-up': <CircleCheck />,
};

/** The advisory limit: the shop runs six jobs on its presses at once. */
const LIMITS: Partial<Record<StatusId, number>> = { 'in-production': 6 };

type Order = Record<StatusId, string[]>;

/** Each column's jobs in their priority, from the list's order to start with. */
const orderOf = (jobs: Job[]): Order =>
  Object.fromEntries(STATUS_ORDER.map((status) => [status, jobs.filter((job) => job.status === status).map((job) => job.code)])) as Order;

/** The order after a card leaves its column and lands at index in another (or its own). */
function placeIn(order: Order, code: string, to: StatusId, index: number): Order {
  const next = Object.fromEntries(STATUS_ORDER.map((status) => [status, order[status].filter((item) => item !== code)])) as Order;
  const column = [...next[to]];
  column.splice(Math.max(0, Math.min(index, column.length)), 0, code);
  next[to] = column;
  return next;
}

/** A column's jobs as they show: the order kept, then any job that reached the status another way. */
function columnJobs(jobs: Job[], order: Order, status: StatusId): Job[] {
  const here = jobs.filter((job) => job.status === status);
  const ranked = order[status].map((code) => here.find((job) => job.code === code)).filter((job): job is Job => Boolean(job));
  return [...ranked, ...here.filter((job) => !order[status].includes(job.code))];
}

const titleOf = (code: string | null) =>
  code ? document.querySelector<HTMLElement>(`[data-slot="board-card"][data-value="${CSS.escape(code)}"] [data-slot="board-card-title"]`) : null;

type JobPatch = Partial<Pick<Job, 'status' | 'assignee' | 'due'>>;

export function OpsBoard() {
  const timers = React.useRef<number[]>([]);
  React.useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), []);

  const [jobs, setJobs] = React.useState<Job[]>(getJobs);
  const [order, setOrder] = React.useState<Order>(() => orderOf(getJobs()));
  const [folded, setFolded] = React.useState<Partial<Record<StatusId, boolean>>>({ 'picked-up': true });
  const [pending, setPending] = React.useState<string[]>([]);

  const columns = STATUS_ORDER.map((status) => ({ status, jobs: columnJobs(jobs, order, status) }));
  // The peek steps through the cards as they show, column by column; a folded column's are hidden.
  const shown = columns.filter((column) => !folded[column.status]).flatMap((column) => column.jobs.map((job) => job.code));
  const peek = usePeek({ ids: shown, onOpenPage: (code) => openRecord(code), rowTitle: titleOf });
  const peekJob = peek.item ? (jobs.find((job) => job.code === peek.item) ?? null) : null;

  // The highlight (J and K); the peek follows it while it shows, and it follows the peek's Previous,
  // Next, Back and Forward.
  const [highlight, setHighlight] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (peek.item && peek.item !== highlight && shown.includes(peek.item)) setHighlight(peek.item);
    // Only the peek's item moves it here; the keys move it through onHighlightChange.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [peek.item]);

  const owners: PickerOption[] = Array.from(new Set(jobs.map((job) => job.assignee)))
    .sort((a, b) => a.localeCompare(b))
    .map((name) => ({ value: name, label: name }));

  const setStatus = (code: string, status: StatusId, entry: Job['activity'][number] | null, drop?: Job['activity'][number]) =>
    setJobs((list) =>
      list.map((item) => {
        if (item.code !== code) return item;
        const activity = entry ? [entry, ...item.activity] : item.activity.filter((line) => line !== drop);
        const next: Job = { ...item, status, activity };
        saveJob(next);
        return next;
      }),
    );

  // A move applies at once (Q3). Undo puts the card back in its column at its place, whatever moved
  // since, and its status with it.
  const move = ({ value, from, to, index }: BoardMove) => {
    const job = jobs.find((item) => item.code === value);
    if (!job) return;
    const was = { status: from as StatusId, index: columnJobs(jobs, order, from as StatusId).findIndex((item) => item.code === value) };
    const target = to as StatusId;
    setOrder((current) => placeIn(current, value, target, index));
    const entry = from !== to ? { who: ME, text: `moved it to ${STATUS[target].label}`, when: 'Just now' } : null;
    if (entry) setStatus(value, target, entry);
    toast.undo(from === to ? `Moved ${value} to position ${index + 1}` : `Moved ${value} to ${STATUS[target].label}`, () => {
      setOrder((current) => placeIn(current, value, was.status, was.index));
      if (entry) setStatus(value, was.status, null, entry);
    }, { description: job.title });
  };

  // The peek's Pickers and the card's owner apply after the preview's delay, with their undo (D-79).
  const change = (job: Job, patch: JobPatch) =>
    new Promise<void>((resolve) => {
      const timer = window.setTimeout(() => {
        const text = patch.status ? `moved it to ${STATUS[patch.status].label}` : patch.assignee ? `gave it to ${patch.assignee}` : `moved the due date`;
        const entry = { who: ME, text, when: 'Just now' };
        const before = { status: job.status, assignee: job.assignee, due: job.due };
        const place = columnJobs(jobs, order, job.status).findIndex((item) => item.code === job.code);
        setJobs((list) =>
          list.map((item) => {
            if (item.code !== job.code) return item;
            const next: Job = { ...item, ...patch, activity: [entry, ...item.activity] };
            saveJob(next);
            return next;
          }),
        );
        // A new status lands the card at the top of its column, as S does.
        if (patch.status) setOrder((current) => placeIn(current, job.code, patch.status as StatusId, 0));
        const said = patch.status ? `Moved ${job.code} to ${STATUS[patch.status].label}` : patch.assignee ? `Gave ${job.code} to ${patch.assignee}` : `Changed the due date of ${job.code}`;
        toast.undo(said, () => {
          setJobs((list) =>
            list.map((item) => {
              if (item.code !== job.code) return item;
              const next: Job = { ...item, ...before, activity: item.activity.filter((line) => line !== entry) };
              saveJob(next);
              return next;
            }),
          );
          if (patch.status) setOrder((current) => placeIn(current, job.code, before.status, place));
        }, { description: job.title });
        resolve();
      }, FAKE_DELAY);
      timers.current.push(timer);
    });

  const advance = (job: Job) => {
    const action = nextAction(job);
    if (!action) return;
    setPending((codes) => [...codes, job.code]);
    const timer = window.setTimeout(() => {
      setJobs((list) =>
        list.map((item) => {
          if (item.code !== job.code) return item;
          const next: Job = { ...item, status: action.to, payment: action.payment ?? item.payment, activity: [{ who: ME, text: action.activity, when: 'Just now' }, ...item.activity] };
          saveJob(next);
          return next;
        }),
      );
      setOrder((current) => placeIn(current, job.code, action.to, 0));
      setPending((codes) => codes.filter((code) => code !== job.code));
    }, FAKE_DELAY);
    timers.current.push(timer);
  };

  // The cards are drawn again only when what they show changes: the jobs, their order, a folded
  // column, a save, the peek's card. A press or J and K moves the highlight, which renders this page
  // (the highlight is its state, for the peek) but leaves the cards as they were; the Board redraws
  // the card the highlight leaves and the one it reaches (Δ-248).
  const peekItem = peek.item;
  const boardColumns = React.useMemo(
    () =>
      columns.map(({ status, jobs: cards }) => {
        const pieces = status === 'in-production' ? cards.reduce((sum, job) => sum + quantity(job), 0) : null;
        return (
          <BoardColumn
            key={status}
            value={status}
            label={STATUS[status].label}
            icon={ICON[status]}
            limit={LIMITS[status]}
            count={cards.length}
            sum={pieces === null ? undefined : <><span className={NUM}>{pieces}</span> pieces</>}
            collapsed={Boolean(folded[status])}
            onCollapsedChange={(next) => setFolded((current) => ({ ...current, [status]: next }))}
            actions={status === 'draft' ? <IconButton variant="ghost" icon={<Plus />} label="New quote" onClick={() => toast('New quote', { description: 'The quote form opens in GlobalVision.' })} /> : undefined}
            data-testid={`column-${status}`}
          >
            {cards.map((job) => (
              <BoardCard
                key={job.code}
                value={job.code}
                title={job.title}
                current={peekItem === job.code}
                pending={pending.includes(job.code)}
                meta={<DueDate job={job} />}
                owner={(control) => (
                  <Picker
                    label="Owner"
                    trigger="ghost"
                    items={owners}
                    value={job.assignee}
                    open={control.open}
                    onOpenChange={control.onOpenChange}
                    finalFocus={control.finalFocus}
                    onValueChange={(next) => (next && next !== job.assignee ? change(job, { assignee: next }) : undefined)}
                    renderValue={(chosen) => (chosen[0] ? <Person name={chosen[0].label} size="sm" /> : null)}
                    className={`w-auto min-w-[var(--touch-target-min)] ${SMALL}`}
                  />
                )}
                menu={
                  <MenuItem icon={<SquareArrowOutUpRight />} onClick={() => openRecord(job.code)}>
                    Open the job page
                  </MenuItem>
                }
              />
            ))}
          </BoardColumn>
        );
      }),
    // change and owners follow jobs and order; the rest is the module's or React's setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [jobs, order, folded, pending, peekItem],
  );

  const sidebar = useSidebarMode();
  const nav = { current: 'board' as const, jobs, onNavigate: (view: ViewId) => openQueue(view) };

  return (
    <div>
      <AppShell className="oq-shell" sidebar={sidebar.mode}>
        <OpsSidebar {...nav} folded={sidebar.folded} />

        <AppShellHeader
          breadcrumbs={
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <OpsPhoneNav {...nav} />
              <OpsSidebarToggle sidebar={sidebar} />
              <Breadcrumbs lang="en" className="max-md:hidden" items={[{ label: 'Production' }, { label: 'Board' }]} />
              <h1 className="ud-h1 m-0 min-w-0 truncate md:sr-only">Board</h1>
            </div>
          }
        />

        <AppShellPanes>
          <AppShellPane aria-label="Board" className="ob-pane">
            <div className="ob-content">
              <Board
                label="Jobs by status"
                lang="en"
                className="ob-board"
                onMove={move}
                onOpen={(value, event) => peek.openFromRow(value, event)}
                keys="page"
                highlight={highlight}
                onHighlightChange={(value) => {
                  setHighlight(value);
                  peek.follow(value);
                }}
                onEscape={peek.escape}
                data-testid="ops-board"
              >
                {boardColumns}
              </Board>
            </div>
          </AppShellPane>

          {/* The peek (W4-15): last in the panes, docked beside the board from 1024px. */}
          <Peek {...peek.props} open={peekJob !== null} label="Board" lang="en" data-testid="board-peek">
            {peekJob ? (
              <JobPeekBody
                job={peekJob}
                pending={pending.includes(peekJob.code)}
                owners={owners}
                onAdvance={() => advance(peekJob)}
                onChange={(patch) => change(peekJob, patch)}
              />
            ) : null}
          </Peek>
        </AppShellPanes>
      </AppShell>
    </div>
  );
}
