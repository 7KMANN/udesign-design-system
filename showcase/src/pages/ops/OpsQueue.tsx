// Proposal page (ECH-527): the job queue with a side peek, the Linear and GitHub issue-list
// pattern, built only from registry components so every token set and proposal restyles it.
// Geometry reads the token hooks: --nav-item-height, --row-height, --cell-padding-x,
// --peek-width, --content-max, --surface-padding, --toolbar-height, --shell-inset.
// Sample data only: a fictional decoration shop, see queue-data.ts.
import * as React from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  CircleCheck,
  Factory,
  FileText,
  Hourglass,
  ListTodo,
  type LucideIcon,
  Menu,
  Package,
  Receipt,
  Search,
  TriangleAlert,
  Users,
  X,
} from 'lucide-react';
import { AppShell, AppShellPane, AppShellPanes, AppShellSidebar, AppShellToolbar } from '@/components/ui/app-shell';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DescriptionDetails, DescriptionList, DescriptionTerm } from '@/components/ui/description-list';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { Lockup } from '@/components/ui/lockup';
import { NativeSelect } from '@/components/ui/native-select';
import { Pressable } from '@/components/ui/pressable';
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  clearPendingView,
  getJobs,
  getPendingView,
  isOpen,
  isOverdue,
  type Job,
  ME,
  methods,
  nextAction,
  nextStep,
  openRecord,
  PAYMENT,
  quantity,
  saveJob,
  shortDate,
  sizeRun,
  STATUS,
  STATUS_ORDER,
  type StatusId,
  TODAY,
  type ViewId,
} from './queue-data';
import './ops-queue.css';

// Figures go through the numeric pair, codes through the data face (DESIGN.md "Typography").
export const NUM = '[font-family:var(--font-numeric)] [font-variant-numeric:var(--font-numeric-variant)]';
export const DATA = '[font-family:var(--font-data)]';
// Secondary text reads the small-text hook, which defaults to Tailwind's text-sm.
export const SMALL = 'text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)]';
export const MUTED = 'text-[var(--muted-foreground)]';

// The time a commit takes in this preview: long enough to see the pending state.
export const FAKE_DELAY = 800;

// ---------------------------------------------------------------------------
// Navigation: one component, rendered in the sidebar from md and in the phone
// sheet below it, so the two never drift (D-36).

type NavItem = { id: ViewId; label: string; icon: LucideIcon; count?: (jobs: Job[]) => number };

const inView: Record<ViewId, (job: Job) => boolean> = {
  queue: isOpen,
  production: (job) => job.status === 'in-production',
  waiting: (job) => job.status === 'quote-sent' || job.status === 'waiting-payment',
  done: (job) => job.status === 'picked-up',
  quotes: (job) => job.status === 'draft' || job.status === 'quote-sent',
  invoices: (job) => job.status === 'waiting-payment',
  clients: () => false,
  supplies: () => false,
};
const countOf = (view: ViewId) => (jobs: Job[]) => jobs.filter(inView[view]).length;

const NAV: { group: string; items: NavItem[] }[] = [
  {
    group: 'Jobs',
    items: [
      { id: 'queue', label: 'Queue', icon: ListTodo, count: countOf('queue') },
      { id: 'production', label: 'In production', icon: Factory, count: countOf('production') },
      { id: 'waiting', label: 'Waiting on client', icon: Hourglass, count: countOf('waiting') },
      { id: 'done', label: 'Done', icon: CircleCheck },
    ],
  },
  {
    group: 'Shop',
    items: [
      { id: 'clients', label: 'Clients', icon: Users },
      { id: 'supplies', label: 'Supplies', icon: Package },
    ],
  },
  {
    group: 'Finance',
    items: [
      { id: 'quotes', label: 'Quotes', icon: FileText, count: countOf('quotes') },
      { id: 'invoices', label: 'Invoices', icon: Receipt, count: countOf('invoices') },
    ],
  },
];

export const VIEW_TITLE: Record<ViewId, string> = {
  queue: 'Job queue',
  production: 'In production',
  waiting: 'Waiting on client',
  done: 'Done',
  clients: 'Clients',
  supplies: 'Supplies',
  quotes: 'Quotes',
  invoices: 'Invoices',
};

type NavProps = { current: ViewId; jobs: Job[]; onNavigate: (view: ViewId) => void };

function OpsNav({ current, jobs, onNavigate, inSheet = false }: NavProps & { inSheet?: boolean }) {
  const id = React.useId();
  return (
    <nav aria-label="Main" className={inSheet ? 'grid gap-4' : 'grid gap-4 p-2'}>
      {NAV.map(({ group, items }) => (
        <div key={group} role="group" aria-labelledby={`${id}-${group}`} className="grid gap-1">
          <span id={`${id}-${group}`} className="ud-label px-2">{group}</span>
          <ul className="grid gap-px">
            {items.map(({ id: view, label, icon: Icon, count }) => {
              const n = count?.(jobs);
              // Navigation is chrome: never the accent. The current page is marked by fill and weight.
              const item = (
                <Pressable type="button" aria-current={view === current ? 'page' : undefined} onClick={() => onNavigate(view)} className={`oq-nav-item ${SMALL}`}>
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate">{label}</span>
                  {/* Nothing empty takes room: no count, no element. */}
                  {n ? <span className={`${NUM} ${MUTED}`}>{n}</span> : null}
                </Pressable>
              );
              return <li key={view}>{inSheet ? <SheetClose asChild>{item}</SheetClose> : item}</li>;
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** The sidebar from md: the lockup in a row as tall as the toolbar beside it, then the nav. */
export function OpsSidebar(props: NavProps) {
  return (
    <AppShellSidebar aria-label="Workspace">
      {/* As tall as the toolbar plus the inset above it, so the two rules line up under any proposal. */}
      <div className="flex min-h-[calc(var(--toolbar-height,var(--control-height))+var(--shell-inset,0px))] items-center border-b border-[var(--sidebar-border)] px-4">
        <Lockup className="h-6" />
      </div>
      <OpsNav {...props} />
    </AppShellSidebar>
  );
}

/** Phones: the sidebar hides and the same nav opens from a menu button, first in the toolbar. */
export function OpsPhoneNav(props: NavProps) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="shrink-0 md:hidden" aria-label="Menu">
          <Menu className="size-5" aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" closeLabel="Close menu" className="oq-nav-sheet" aria-describedby={undefined}>
        <SheetHeader>
          <SheetTitle><Lockup className="h-6" /></SheetTitle>
        </SheetHeader>
        <OpsNav {...props} inSheet />
      </SheetContent>
    </Sheet>
  );
}

// ---------------------------------------------------------------------------
// Small parts shared with the project record.

export function JobStatus({ status, wrap }: { status: StatusId; wrap?: boolean }) {
  const { label, tone } = STATUS[status];
  // Dot plus word: the colour is never the only signal (ban 11).
  return (
    <StatusBadge tone={tone} wrap={wrap} icon={<span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />}>
      {label}
    </StatusBadge>
  );
}

export function MethodChips({ job }: { job: Job }) {
  // A category, not a status: neutral and outlined, the word alone.
  return (
    <span className="inline-flex shrink-0 flex-wrap gap-1">
      {methods(job).map((method) => (
        <Badge key={method} variant="outline">{method}</Badge>
      ))}
    </span>
  );
}

export function DueDate({ job }: { job: Job }) {
  if (isOverdue(job)) {
    // The one warning in a row: the tone, an icon and the word.
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap font-medium text-[var(--tone-warning-foreground)]">
        <TriangleAlert className="size-3.5 shrink-0" aria-hidden="true" />
        Overdue, <span className={NUM}>{shortDate(job.due)}</span>
      </span>
    );
  }
  if (job.due === TODAY) return <span className="whitespace-nowrap">Due today</span>;
  return <span className="whitespace-nowrap">Due <span className={NUM}>{shortDate(job.due)}</span></span>;
}

export function Person({ name }: { name: string }) {
  // The name always stands beside the avatar; the avatar is decorative.
  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <Avatar name={name} />
      <span className="truncate">{name}</span>
    </span>
  );
}

const Sep = () => <span aria-hidden="true" className={MUTED}>·</span>;

// ---------------------------------------------------------------------------
// The list.

type RowProps = {
  job: Job;
  selected: boolean;
  tabbable: boolean;
  onOpen: () => void;
  register: (node: HTMLButtonElement | null) => void;
};

function JobRow({ job, selected, tabbable, onOpen, register }: RowProps) {
  return (
    <li>
      {/* A clickable row is a Pressable: a real button, one Tab stop for the whole list. */}
      <Pressable
        ref={register}
        type="button"
        tabIndex={tabbable ? 0 : -1}
        aria-current={selected ? 'true' : undefined}
        data-selected={selected ? '' : undefined}
        onClick={onOpen}
        className="oq-row"
      >
        <span className="oq-row-grid">
          <span className="oq-row-title flex min-w-0 items-center gap-2">
            <span className="oq-row-title-text font-medium">{job.title}</span>
            <MethodChips job={job} />
          </span>
          <span className={`oq-row-meta flex min-w-0 items-center gap-2 ${SMALL} ${MUTED}`}>
            <span className={`${DATA} whitespace-nowrap`}>{job.code}</span>
            <Sep />
            <span className="oq-row-client min-w-0">{job.client}</span>
            <span className="oq-row-qty items-center gap-2 whitespace-nowrap">
              <Sep />
              <span><span className={NUM}>{quantity(job)}</span> pieces</span>
            </span>
            <Sep />
            <DueDate job={job} />
          </span>
          <span className="oq-row-status"><JobStatus status={job.status} /></span>
          <span className={`oq-row-assignee ${SMALL}`}><Person name={job.assignee} /></span>
        </span>
      </Pressable>
    </li>
  );
}

function ShortcutHint() {
  return (
    <p className={`flex items-center gap-1 whitespace-nowrap ${SMALL} ${MUTED}`}>
      <kbd className="oq-kbd">J</kbd><kbd className="oq-kbd">K</kbd> or arrows to move, <kbd className="oq-kbd">Enter</kbd> to open, <kbd className="oq-kbd">Esc</kbd> to close
    </p>
  );
}

// ---------------------------------------------------------------------------
// The peek: a pane beside the list from md, a full-screen sheet below it.

type PeekProps = {
  job: Job;
  position: number;
  count: number;
  pending: boolean;
  onStep: (delta: 1 | -1) => void;
  onClose: () => void;
  onAdvance: () => void;
  inSheet?: boolean;
};

function JobPeek({ job, position, count, pending, onStep, onClose, onAdvance, inSheet = false }: PeekProps) {
  const action = nextAction(job);
  const Title = inSheet ? SheetTitle : 'h2';
  const close = (
    <Button variant="ghost" size="icon" aria-label="Close details" onClick={inSheet ? undefined : onClose}>
      <X className="size-4" aria-hidden="true" />
    </Button>
  );
  const section = 'grid gap-4 border-t border-[var(--border)] pt-4';
  return (
    <div className={inSheet ? 'grid gap-4' : 'grid gap-4 p-[var(--surface-padding,1rem)]'}>
      <div className="flex items-center gap-2">
        <span className={`${DATA} ${SMALL}`}>{job.code}</span>
        {position > 0 ? <span className={`${SMALL} ${MUTED}`}><span className={NUM}>{position}</span> of <span className={NUM}>{count}</span></span> : null}
        <span className="ml-auto flex items-center">
          {/* Step through the list without closing: ghost, never the accent. */}
          <Button variant="ghost" size="icon" aria-label="Previous job" disabled={position <= 1} onClick={() => onStep(-1)}>
            <ChevronUp className="size-4" aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Next job" disabled={position >= count} onClick={() => onStep(1)}>
            <ChevronDown className="size-4" aria-hidden="true" />
          </Button>
          {inSheet ? <SheetClose asChild>{close}</SheetClose> : close}
        </span>
      </div>

      <div className="grid gap-2">
        <Title className="ud-h2 m-0">{job.title}</Title>
        <div><JobStatus status={job.status} /></div>
      </div>

      <section aria-labelledby={`next-${job.code}`} className={section}>
        <div className="grid gap-1">
          <h3 id={`next-${job.code}`} className="ud-label m-0">Next step</h3>
          <p className="m-0 font-medium">{nextStep(job)}</p>
        </div>
        {/* The panel's one accent-filled control: it commits work. */}
        {action ? <Button className="justify-self-start" pending={pending} onClick={onAdvance}>{action.label}</Button> : null}
      </section>

      <section aria-label="Properties" className={section}>
        <DescriptionList className={`items-baseline ${SMALL}`}>
          <DescriptionTerm>Client</DescriptionTerm>
          <DescriptionDetails>{job.client}, {job.contact}</DescriptionDetails>
          <DescriptionTerm>Method</DescriptionTerm>
          <DescriptionDetails>{methods(job).join(', ')}</DescriptionDetails>
          <DescriptionTerm>Quantity</DescriptionTerm>
          <DescriptionDetails><span className={NUM}>{quantity(job)}</span> pieces</DescriptionDetails>
          <DescriptionTerm>Sizes</DescriptionTerm>
          <DescriptionDetails className={NUM}>{sizeRun(job)}</DescriptionDetails>
          <DescriptionTerm>Due</DescriptionTerm>
          <DescriptionDetails><DueDate job={job} /></DescriptionDetails>
          <DescriptionTerm>Payment</DescriptionTerm>
          <DescriptionDetails>{PAYMENT[job.payment]}</DescriptionDetails>
          <DescriptionTerm>Owner</DescriptionTerm>
          <DescriptionDetails><Person name={job.assignee} /></DescriptionDetails>
        </DescriptionList>
      </section>

      <section aria-labelledby={`activity-${job.code}`} className={section}>
        <h3 id={`activity-${job.code}`} className="ud-h3 m-0">Activity</h3>
        <ol className={`m-0 grid list-none gap-3 p-0 ${SMALL}`}>
          {job.activity.slice(0, 4).map((entry, index) => (
            <li key={`${entry.when}-${index}`} className="grid gap-px">
              <span><span className="font-semibold">{entry.who}</span> {entry.text}</span>
              <span className={`${NUM} ${MUTED}`}>{entry.when}</span>
            </li>
          ))}
        </ol>
        {/* Peek first, the full page on request. */}
        <Button variant="secondary" className="justify-self-start" onClick={() => openRecord(job.code)}>
          Open full record
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </Button>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------

function useMediaQuery(query: string) {
  const [matches, setMatches] = React.useState(() => window.matchMedia(query).matches);
  React.useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setMatches(media.matches);
    onChange();
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

type Density = '' | 'compact' | 'comfortable';

export function OpsQueue() {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const rows = React.useRef(new Map<string, HTMLButtonElement>());
  const timers = React.useRef<number[]>([]);
  // AppShell's own breakpoint: the peek is a pane where the sidebar shows, a sheet where it hides.
  const wide = useMediaQuery('(min-width: 768px)');

  const [jobs, setJobs] = React.useState<Job[]>(getJobs);
  const [view, setView] = React.useState<ViewId>(() => getPendingView() ?? 'queue');
  const [query, setQuery] = React.useState('');
  const [status, setStatus] = React.useState<StatusId | 'all'>('all');
  const [density, setDensity] = React.useState<Density>('');
  // A desktop opens on a selected job with its peek, so the screen shows its pattern. A phone
  // opens on the list alone: there the peek covers it.
  const [selected, setSelected] = React.useState(() => (window.matchMedia('(min-width: 768px)').matches ? 'J-2418' : ''));
  const [peekOpen, setPeekOpen] = React.useState(() => window.matchMedia('(min-width: 768px)').matches);
  const [pending, setPending] = React.useState<string[]>([]);
  const [announcement, setAnnouncement] = React.useState('');

  React.useEffect(() => clearPendingView(), []);
  React.useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), []);

  const needle = query.trim().toLowerCase();
  const visible = jobs
    .filter(inView[view])
    .filter((job) => status === 'all' || job.status === status)
    .filter((job) => !needle || `${job.code} ${job.title} ${job.client}`.toLowerCase().includes(needle))
    .sort((a, b) => (view === 'done' ? b.due.localeCompare(a.due) : a.due.localeCompare(b.due)));
  const index = visible.findIndex((job) => job.code === selected);
  const selectedJob = jobs.find((job) => job.code === selected) ?? null;
  // The row a Tab lands on: the selected one, or the first while the selection is filtered out.
  const tabStop = index >= 0 ? selected : visible[0]?.code;

  const focusRow = (code: string) => {
    const node = rows.current.get(code);
    if (!node) return;
    node.scrollIntoView({ block: 'nearest' });
    node.focus({ preventScroll: true });
  };

  const step = (delta: 1 | -1, moveFocus: boolean) => {
    if (!visible.length) return;
    const next = index < 0 ? 0 : Math.min(visible.length - 1, Math.max(0, index + delta));
    const code = visible[next].code;
    setSelected(code);
    if (moveFocus) focusRow(code);
  };

  const openJob = (code: string) => {
    setSelected(code);
    setPeekOpen(true);
  };

  const closePeek = () => {
    setPeekOpen(false);
    // After the pane or sheet has gone, the focus goes back to the row it came from.
    window.setTimeout(() => focusRow(selected), 0);
  };

  const navigate = (next: ViewId) => {
    setView(next);
    setStatus('all');
  };

  const advance = (job: Job) => {
    const action = nextAction(job);
    if (!action) return;
    setPending((codes) => [...codes, job.code]);
    const timer = window.setTimeout(() => {
      const next: Job = {
        ...job,
        status: action.to,
        payment: action.payment ?? job.payment,
        activity: [{ who: ME, text: action.activity, when: 'Just now' }, ...job.activity],
      };
      saveJob(next);
      setJobs((list) => list.map((item) => (item.code === job.code ? next : item)));
      setPending((codes) => codes.filter((code) => code !== job.code));
      setAnnouncement(`${job.code}: ${STATUS[action.to].label}`);
    }, FAKE_DELAY);
    timers.current.push(timer);
  };

  // J and K or the arrows move the selection, Enter opens it, Esc closes the peek. Never while
  // typing, and never inside a dialog or a list box, which own their keys.
  const onKey = React.useRef<(event: KeyboardEvent) => void>(() => {});
  onKey.current = (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target as HTMLElement;
    const root = rootRef.current;
    if (!root || (target !== document.body && !root.contains(target))) return;
    if (target.closest('input, textarea, select, [contenteditable="true"], [role="dialog"], [role="listbox"]')) return;
    const inList = target === document.body || Boolean(target.closest('.oq-list'));
    const key = event.key;
    if (key === 'j' || key === 'k' || (inList && (key === 'ArrowDown' || key === 'ArrowUp'))) {
      event.preventDefault();
      step(key === 'j' || key === 'ArrowDown' ? 1 : -1, inList);
    } else if (key === 'Enter' && target === document.body && selectedJob) {
      event.preventDefault();
      openJob(selectedJob.code);
    } else if (key === 'Escape' && peekOpen) {
      event.preventDefault();
      closePeek();
    }
  };
  React.useEffect(() => {
    const listener = (event: KeyboardEvent) => onKey.current(event);
    document.addEventListener('keydown', listener);
    return () => document.removeEventListener('keydown', listener);
  }, []);

  const peek = selectedJob ? (
    <JobPeek
      key={selectedJob.code}
      job={selectedJob}
      position={index + 1}
      count={visible.length}
      pending={pending.includes(selectedJob.code)}
      onStep={(delta) => step(delta, false)}
      onClose={closePeek}
      onAdvance={() => advance(selectedJob)}
      inSheet={!wide}
    />
  ) : null;
  const paneOpen = wide && peekOpen && peek !== null;
  const nav: NavProps = { current: view, jobs, onNavigate: navigate };
  const listed = view !== 'clients' && view !== 'supplies';

  return (
    <div ref={rootRef}>
      <AppShell className="oq-shell">
        <OpsSidebar {...nav} />

        {/* One row from md (ban 30); on a phone the search takes a row of its own. */}
        <AppShellToolbar className="max-md:flex-wrap max-md:py-2">
          <OpsPhoneNav {...nav} />
          <h1 className="ud-h1 m-0 mr-auto min-w-0 truncate">{VIEW_TITLE[view]}</h1>
          {listed ? (
            // On a phone the search and the filter take the second row together.
            <div className="flex items-center gap-2 max-md:basis-full">
              <div className="relative min-w-0 max-md:flex-1 md:w-56">
                <Search className={`pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 ${MUTED}`} aria-hidden="true" />
                <Input type="search" aria-label="Search jobs" placeholder="Search jobs" value={query} onChange={(event) => setQuery(event.target.value)} className="pl-9" />
              </div>
              <NativeSelect aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value as StatusId | 'all')} className="shrink-0 max-md:w-[9.5rem] md:w-[11rem]">
                <option value="all">All statuses</option>
                {STATUS_ORDER.map((id) => <option key={id} value={id}>{STATUS[id].label}</option>)}
              </NativeSelect>
              {/* The view sets the list's density; touch keeps its floor, so phones do without.
                  data-density-control lets a density option take the control away (proposals/a-opt-density-*). */}
              <span data-density-control="" className="contents">
                <NativeSelect aria-label="Row density" value={density} onChange={(event) => setDensity(event.target.value as Density)} className="shrink-0 max-md:hidden md:w-[11rem]">
                  <option value="">Standard rows</option>
                  <option value="compact">Compact rows</option>
                  <option value="comfortable">Comfortable rows</option>
                </NativeSelect>
              </span>
            </div>
          ) : null}
        </AppShellToolbar>

        <AppShellPanes className={paneOpen ? 'md:grid-cols-[minmax(0,1fr)_var(--peek-width,20rem)]' : undefined}>
          <AppShellPane aria-label="Jobs" className="oq-list" data-density={density || undefined}>
            <div className="oq-content">
              {listed ? (
                <>
                  <div className={`flex min-h-[var(--touch-target-min)] items-center gap-4 border-b border-[var(--border)] px-[var(--cell-padding-x,1rem)] ${SMALL} ${MUTED}`}>
                    <p className="m-0 mr-auto"><span className={NUM}>{visible.length}</span> {visible.length === 1 ? 'job' : 'jobs'}, {view === 'done' ? 'latest first' : 'soonest due first'}</p>
                    <span className="max-lg:hidden"><ShortcutHint /></span>
                  </div>
                  {visible.length ? (
                    <ul aria-label={VIEW_TITLE[view]} className="m-0 list-none p-0">
                      {visible.map((job) => (
                        <JobRow
                          key={job.code}
                          job={job}
                          selected={job.code === selected}
                          tabbable={job.code === tabStop}
                          onOpen={() => openJob(job.code)}
                          register={(node) => {
                            if (node) rows.current.set(job.code, node);
                            else rows.current.delete(job.code);
                          }}
                        />
                      ))}
                    </ul>
                  ) : (
                    <div className="p-[var(--surface-padding,1rem)]">
                      <EmptyState
                        title="No jobs match"
                        description={needle ? `Nothing in ${VIEW_TITLE[view].toLowerCase()} matches "${query.trim()}".` : 'No job in this view has that status.'}
                        action={<Button variant="secondary" onClick={() => { setQuery(''); setStatus('all'); }}>Clear filters</Button>}
                      />
                    </div>
                  )}
                </>
              ) : (
                <div className="p-[var(--surface-padding,1rem)]">
                  <EmptyState
                    title={`${VIEW_TITLE[view]} is not in this preview`}
                    description="This preview holds the job queue and the project record."
                    action={<Button variant="secondary" onClick={() => navigate('queue')}>Back to the queue</Button>}
                  />
                </div>
              )}
            </div>
          </AppShellPane>

          {paneOpen ? (
            <AppShellPane aria-label="Job details" className="bg-[var(--card)]">
              {peek}
            </AppShellPane>
          ) : null}
        </AppShellPanes>
      </AppShell>

      {/* Below md the same peek opens full screen. Its own close button sits in its header. */}
      <Sheet open={!wide && peekOpen && peek !== null} onOpenChange={(open) => { if (!open) setPeekOpen(false); }}>
        <SheetContent side="right" hideClose className="oq-peek-sheet" aria-describedby={undefined}>
          {!wide ? peek : null}
        </SheetContent>
      </Sheet>

      {/* Idle until a commit lands; outside every gap, so it takes no room. */}
      <p role="status" className="sr-only">{announcement}</p>
    </div>
  );
}
