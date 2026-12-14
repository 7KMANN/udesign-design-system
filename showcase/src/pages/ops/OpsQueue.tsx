// Proposal page (ECH-527): the job queue with a side peek, the Linear and GitHub issue-list
// pattern, built only from registry components so every token set and proposal restyles it.
// The row shows less (D-75, Kaleb 2026-12-12: "E. Show less (Recommended)"): title, due or Overdue,
// the status as its one box, and the owner. Code, client, methods and quantity are in the peek and
// the record; the method is a filter, not a label on every row.
// The list is ListRows (W3-07, D-86 proposed; Kaleb, Q2: "Title opens, controls work (Recommended)"):
// a press on a row opens its peek, the status and the owner are ghost Pickers that work in place, J
// and K move a highlight apart from the ticks, and ticked rows bring the floating bulk bar.
// Geometry reads the token hooks: --nav-item-height, --row-height, --cell-padding-x,
// --peek-width, --content-max, --surface-padding, --toolbar-height, --shell-inset.
// Sample data only: a fictional decoration shop, see queue-data.ts.
import * as React from 'react';
import {
  Archive,
  ArrowRightLeft,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  CircleCheck,
  Factory,
  FileText,
  Hourglass,
  Link2,
  ListTodo,
  type LucideIcon,
  Menu,
  Package,
  Receipt,
  Trash2,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { AppShell, AppShellPane, AppShellPanes, AppShellSidebar, AppShellToolbar } from '@/components/ui/app-shell';
import { Avatar } from '@/components/ui/avatar';
import { BulkBar } from '@/components/ui/bulk-bar';
import { Button } from '@/components/ui/button';
import { useCommandContext, type CommandMenuItem } from '@/components/ui/command-menu';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from '@/components/ui/context-menu';
import { DisplayOptions } from '@/components/ui/display-options';
import { DescriptionDetails, DescriptionList, DescriptionTerm } from '@/components/ui/description-list';
import { EmptyState } from '@/components/ui/empty-state';
import { AddFilter, FilterBar, type FilterBarField, FilterDrawer, useFilterBar } from '@/components/ui/filter-bar';
import { Kbd } from '@/components/ui/kbd';
import { ListRow, ListRowGroup, ListRowMeta, ListRows } from '@/components/ui/list-row';
import { Lockup } from '@/components/ui/lockup';
import { MenuGroup, MenuItem, MenuLabel, MenuSeparator, MenuSub, MenuSubContent, MenuSubTrigger } from '@/components/ui/menu';
import { NavGroup, NavItem } from '@/components/ui/nav-item';
import { Picker, type PickerOption } from '@/components/ui/picker';
import { ViewTabs } from '@/components/ui/saved-views';
import { Search } from '@/components/ui/search';
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { StatusBadge } from '@/components/ui/status-badge';
import { toast } from '@/components/ui/toaster';
import { useSelection } from '@/components/ui/use-selection';
import { useShortcut } from '@/components/ui/use-shortcut';
import { useViewState } from '@/components/ui/use-view-state';
import {
  clearPendingView,
  getJobs,
  getPendingView,
  isOpen,
  isOverdue,
  type Job,
  ME,
  type Method,
  methods,
  nextAction,
  nextStep,
  openRecord,
  PAYMENT,
  quantity,
  removeJob,
  restoreJob,
  saveJob,
  shortDate,
  sizeRun,
  STATUS,
  STATUS_ORDER,
  type StatusId,
  TODAY,
  type ViewId,
} from './queue-data';
import { groupJobs, matchesFilters, QUEUE_BUILT_IN, QUEUE_FIELDS, QUEUE_GROUPS, QUEUE_SORT, QUEUE_SORTS, QUEUE_SWITCHES, queueViewStore, sortJobs } from './queue-views';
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
  return (
    <nav aria-label="Main" className={inSheet ? 'grid gap-3' : 'grid gap-3 p-2'}>
      {NAV.map(({ group, items }) => (
        // A group heading folds its items away (NavGroup, W1-11).
        <NavGroup key={group} label={group}>
          {items.map(({ id: view, label, icon: Icon, count }) => {
            // Navigation is chrome: never the accent. NavItem marks the current page as a tab of
            // the work panel; its Counter renders nothing for an empty count.
            const item = (
              <NavItem key={view} current={view === current} icon={<Icon aria-hidden="true" />} count={count?.(jobs)} onClick={() => onNavigate(view)}>
                {label}
              </NavItem>
            );
            return inSheet ? <SheetClose key={view} asChild>{item}</SheetClose> : item;
          })}
        </NavGroup>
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
  // The tag (D-72): the word carries the state, the colour is never the only signal (ban 11).
  return (
    <StatusBadge tone={tone} wrap={wrap}>
      {label}
    </StatusBadge>
  );
}

// The methods a job uses, as a fact: plain words, never a box (D-75: a category takes no box).
export const methodWords = (job: Job) => methods(job).join(', ');

const METHODS: Method[] = ['Embroidery', 'DTF', 'Patch'];

export function DueDate({ job }: { job: Job }) {
  if (isOverdue(job)) {
    // The one exception in a row (D-75): the warning tone's fixed icon and the word, the badge's
    // icon look (D-72), never a box. A date that is not late, today's included, stays plain text.
    return (
      <StatusBadge variant="icon" tone="warning">
        {/* One flex item, so the badge's icon gap does not open inside the words. */}
        <span>Overdue, <span className={NUM}>{shortDate(job.due)}</span></span>
      </StatusBadge>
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

// ---------------------------------------------------------------------------
// The filters: status, and the method (D-75: a field people split by every day is a filter, not a
// label on every row). Chips that exist only while set (W3-20, D-90 proposed): "+ Filter" in the
// toolbar, then a view bar with the chips; under 768px "Filters (n)" opens a bottom drawer. The Method
// chip replaces the Method picker of Δ-120 and the filters sheet of Δ-107. The state lives in the
// address (status=hold,production, method=!DTF, q=caps), written by the saved views (useViewState,
// W3-29), so a link, a reload, Back and Forward keep it; the showcase's own page param routes its pages,
// so a page number would be pg.

export const STATUS_OPTIONS: PickerOption[] = STATUS_ORDER.map((id) => ({ value: id, label: STATUS[id].label }));
const METHOD_OPTIONS: PickerOption[] = METHODS.map((id) => ({ value: id, label: id }));

const FILTER_FIELDS: FilterBarField[] = [
  { id: 'status', label: 'Status', kind: 'enum', options: STATUS_OPTIONS, plural: 'statuses' },
  { id: 'method', label: 'Method', kind: 'enum', options: METHOD_OPTIONS, plural: 'methods' },
];
/** The filters the bar shows as chips; the saved views own the rest (queue-views.ts). */
const isChipField = (field: string) => FILTER_FIELDS.some((chip) => chip.id === field);

// ---------------------------------------------------------------------------
// The list.

// The list's id: the bulk bar sends the focus back to its Tab stop when an action ends the selection.
const LIST_ID = 'queue-list';
const jobsWord = (count: number) => (count === 1 ? '1 job' : `${count} jobs`);

/** A row's title: the one press, and where the focus goes back to. */
const titleOf = (code: string | null) =>
  code ? document.querySelector<HTMLElement>(`#${LIST_ID} li[data-job="${CSS.escape(code)}"] [data-slot="list-row-title"]`) : null;

// The keys as Kbd (W2-10). A keycap is hidden from assistive technology, so the words beside it name
// the key once for a screen reader.
function ShortcutHint() {
  const key = (label: string, kbd: React.ReactNode) => (
    <>
      {kbd}
      <span className="sr-only">{label}</span>
    </>
  );
  return (
    <p className={`flex items-center gap-1 whitespace-nowrap ${SMALL} ${MUTED}`}>
      {key('J', <Kbd>J</Kbd>)}{key(' or K', <Kbd>K</Kbd>)} to move, {key('X', <Kbd>X</Kbd>)} to tick, {key('Enter', <Kbd name="enter" lang="en" />)} to open, {key('Escape', <Kbd name="escape" lang="en" />)} to close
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
  owners: PickerOption[];
  onStep: (delta: 1 | -1) => void;
  onClose: () => void;
  onAdvance: () => void;
  /** Saves a status or an owner. The Picker shows it at once and puts it back if this rejects. */
  onChange: (patch: Partial<Pick<Job, 'status' | 'assignee'>>) => Promise<void>;
  inSheet?: boolean;
};

function JobPeek({ job, position, count, pending, owners, onStep, onClose, onAdvance, onChange, inSheet = false }: PeekProps) {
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
        {/* A ghost Picker (W2-17): the status stays the one box, and a press on it changes it. */}
        <Picker
          label="Status"
          trigger="ghost"
          items={STATUS_OPTIONS}
          value={job.status}
          onValueChange={(next) => (next ? onChange({ status: next as StatusId }) : undefined)}
          renderValue={(chosen) => (chosen[0] ? <JobStatus status={chosen[0].value as StatusId} /> : null)}
          className="w-auto justify-self-start"
          data-testid="peek-status"
        />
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
          <DescriptionDetails>{methodWords(job)}</DescriptionDetails>
          <DescriptionTerm>Quantity</DescriptionTerm>
          <DescriptionDetails><span className={NUM}>{quantity(job)}</span> pieces</DescriptionDetails>
          <DescriptionTerm>Sizes</DescriptionTerm>
          <DescriptionDetails className={NUM}>{sizeRun(job)}</DescriptionDetails>
          <DescriptionTerm>Due</DescriptionTerm>
          <DescriptionDetails><DueDate job={job} /></DescriptionDetails>
          <DescriptionTerm>Payment</DescriptionTerm>
          <DescriptionDetails>{PAYMENT[job.payment]}</DescriptionDetails>
          <DescriptionTerm>Owner</DescriptionTerm>
          <DescriptionDetails>
            <Picker
              label="Owner"
              trigger="ghost"
              items={owners}
              value={job.assignee}
              onValueChange={(next) => (next ? onChange({ assignee: next }) : undefined)}
              renderValue={(chosen) => (chosen[0] ? <Person name={chosen[0].label} /> : null)}
              className="my-[-0.25rem]"
              data-testid="peek-owner"
            />
          </DescriptionDetails>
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

export function OpsQueue() {
  const timers = React.useRef<number[]>([]);
  // AppShell's own breakpoint: the peek is a pane where the sidebar shows, a sheet where it hides.
  const wide = useMediaQuery('(min-width: 768px)');

  const [jobs, setJobs] = React.useState<Job[]>(getJobs);
  const [view, setView] = React.useState<ViewId>(() => getPendingView() ?? 'queue');
  // Saved views (W3-29, D-91): the filters, the search and the display live in the address, the views
  // in this browser's storage. The filter bar (W3-20, D-90) shows the Status and Method filters as
  // chips; a view's other filters (Mine's owner, Overdue's due date) are the view's own, behind its tab
  // (merge's reading). The method is a filter, not a label on every row (D-75).
  const views = useViewState({ store: queueViewStore, builtIn: QUEUE_BUILT_IN, fields: QUEUE_FIELDS, defaults: { sort: QUEUE_SORT }, lang: 'en' });
  const query = views.state.q ?? '';
  const setQuery = (q: string) => views.update({ q });
  const showCompleted = Boolean(views.state.options?.completed);
  const bar = useFilterBar({
    fields: FILTER_FIELDS,
    value: views.state.filters.filter((filter) => isChipField(filter.field)),
    onValueChange: (filters) => views.update((state) => ({ ...state, filters: [...state.filters.filter((filter) => !isChipField(filter.field)), ...filters] })),
    lang: 'en',
    words: { result: (count) => jobsWord(count) },
  });
  // A desktop opens on a highlighted job with its peek, so the screen shows its pattern. A phone
  // opens on the list alone: there the peek covers it. The highlight is the open job while the peek
  // shows; the ticks are apart (useSelection).
  const [selected, setSelected] = React.useState(() => (window.matchMedia('(min-width: 768px)').matches ? 'J-2418' : ''));
  const [peekOpen, setPeekOpen] = React.useState(() => window.matchMedia('(min-width: 768px)').matches);
  const [pending, setPending] = React.useState<string[]>([]);
  const [announcement, setAnnouncement] = React.useState('');

  React.useEffect(() => clearPendingView(), []);
  React.useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), []);

  const needle = query.trim().toLowerCase();
  const matching = jobs
    // "Show completed jobs" (Display) brings the picked-up jobs back into the queue.
    .filter((job) => inView[view](job) || (showCompleted && view === 'queue' && job.status === 'picked-up'))
    .filter((job) => matchesFilters(job, views.state.filters))
    .filter((job) => !needle || `${job.code} ${job.title} ${job.client}`.toLowerCase().includes(needle));
  // Done lists the latest first unless the view sorts otherwise.
  const sort = views.state.sort ?? (view === 'done' ? { id: 'due', desc: true } : QUEUE_SORT);
  const groups = groupJobs(sortJobs(matching, sort), views.state.group);
  // Grouped, the list's order is the groups' order, so J and K and the ticks follow what shows.
  const visible = groups ? groups.flatMap((group) => group.jobs) : sortJobs(matching, sort);
  const sortWords = sort.id === 'code' ? 'by job code' : sort.id === 'client' ? 'by client' : sort.desc ? 'latest first' : 'soonest due first';
  const renderRows = (row: (job: Job) => React.ReactNode) =>
    groups
      ? groups.map((group) => (
          <ListRowGroup key={group.key} value={`group-${group.key}`} label={group.label} count={group.jobs.length}>
            {group.jobs.map(row)}
          </ListRowGroup>
        ))
      : visible.map(row);
  const index = visible.findIndex((job) => job.code === selected);
  const selectedJob = jobs.find((job) => job.code === selected) ?? null;
  // The ticked rows (D-87): a filter or a view drops the ones that leave the list.
  const selection = useSelection({ ids: visible.map((job) => job.code) });

  const focusRow = (code: string) => {
    const node = titleOf(code);
    if (!node) return;
    node.scrollIntoView({ block: 'nearest' });
    node.focus({ preventScroll: true });
  };

  // The peek's Previous and Next step the highlight without moving the focus.
  const step = (delta: 1 | -1) => {
    if (!visible.length) return;
    const next = index < 0 ? 0 : Math.min(visible.length - 1, Math.max(0, index + delta));
    setSelected(visible[next].code);
  };

  const openJob = (code: string) => {
    setSelected(code);
    setPeekOpen(true);
  };

  const closePeek = () => {
    setPeekOpen(false);
    // After the pane or sheet has gone, the focus goes back to the row it came from.
    const code = selected;
    window.setTimeout(() => focusRow(code), 0);
  };

  const navigate = (next: ViewId) => {
    setView(next);
    // A section of the shop starts without the chips; the saved view's own filters stay.
    if (bar.count) bar.clear();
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

  // A Picker in the peek and the row's menu apply at once (D-79): the Picker shows the new value,
  // this saves it after the preview's delay, and the activity names the change. The toast offers
  // Undo for 8s and Ctrl+Z puts it back after (D-77, Kaleb, Q3: "Apply now, 8s Annuler toast").
  const change = (job: Job, patch: Partial<Pick<Job, 'status' | 'assignee'>>) =>
    new Promise<void>((resolve) => {
      const timer = window.setTimeout(() => {
        const text = patch.status ? `moved it to ${STATUS[patch.status].label}` : `gave it to ${patch.assignee}`;
        const entry = { who: ME, text, when: 'Just now' };
        const before = { status: job.status, assignee: job.assignee };
        setJobs((list) =>
          list.map((item) => {
            if (item.code !== job.code) return item;
            const next: Job = { ...item, ...patch, activity: [entry, ...item.activity] };
            saveJob(next);
            return next;
          }),
        );
        // The row no longer shows its code (D-75): the toast names the job by its title too, as Archive does.
        toast.undo(patch.status ? `Moved ${job.code} to ${STATUS[patch.status].label}` : `Gave ${job.code} to ${patch.assignee}`, () => {
          setJobs((list) =>
            list.map((item) => {
              if (item.code !== job.code) return item;
              const next: Job = { ...item, ...before, activity: item.activity.filter((line) => line !== entry) };
              saveJob(next);
              return next;
            }),
          );
        }, { description: job.title });
        resolve();
      }, FAKE_DELAY);
      timers.current.push(timer);
    });

  // Archive applies at once with its undo; delete confirms first and has none (D-81).
  const [menuRow, setMenuRow] = React.useState<string | null>(null);
  const [deleting, setDeleting] = React.useState<string[] | null>(null);
  // Where the focus goes once the menu's row has left the list: the next row, else the one before.
  const focusAfter = React.useRef<string | null>(null);
  const neighbour = (code: string) => {
    const at = visible.findIndex((job) => job.code === code);
    return visible[at + 1]?.code ?? visible[at - 1]?.code ?? null;
  };
  const archive = (code: string) => {
    focusAfter.current = neighbour(code);
    const removed = removeJob(code);
    if (!removed) return;
    setJobs(getJobs());
    toast.undo(`Archived ${code}`, () => {
      restoreJob(removed.job, removed.index);
      setJobs(getJobs());
    }, { description: removed.job.title });
  };
  const remove = async (codes: string[]) => {
    await new Promise((resolve) => window.setTimeout(resolve, FAKE_DELAY));
    // The confirm closes onto the row after the last one (its finalFocus).
    const gone = new Set(codes);
    const after = visible.slice(visible.findIndex((job) => job.code === codes[codes.length - 1]) + 1).find((job) => !gone.has(job.code));
    const before = [...visible].reverse().find((job) => !gone.has(job.code));
    focusAfter.current = after?.code ?? before?.code ?? null;
    codes.forEach((code) => removeJob(code));
    setJobs(getJobs());
    selection.clear();
    toast(codes.length === 1 ? `Deleted ${codes[0]}` : `Deleted ${jobsWord(codes.length)}`);
  };
  const copyLink = (code: string) => {
    void navigator.clipboard?.writeText(`${window.location.origin}/jobs/${code}`).catch(() => undefined);
    toast.success('Link copied', { description: code });
  };
  const owners: PickerOption[] = Array.from(new Set(jobs.map((job) => job.assignee)))
    .sort((a, b) => a.localeCompare(b))
    .map((name) => ({ value: name, label: name }));

  // Bulk actions (D-87; Kaleb, Q3: "Apply now, 8s Annuler toast (Recommended)"): they apply at once
  // to every ticked row and clear the ticks; Undo puts back each row's value and the ticks. A
  // delete confirms first and has no undo (D-77).
  const ticked = () => visible.filter((job) => selection.isSelected(job.code));
  const applyBulk = (patch: Partial<Pick<Job, 'status' | 'assignee'>>) => {
    const targets = ticked().filter((job) => (patch.status ? job.status !== patch.status : job.assignee !== patch.assignee));
    const before = new Map(ticked().map((job) => [job.code, { status: job.status, assignee: job.assignee }]));
    const ticks = selection.state;
    if (!targets.length) return;
    const text = patch.status ? `moved it to ${STATUS[patch.status].label}` : `gave it to ${patch.assignee}`;
    const entries = new Map(targets.map((job) => [job.code, { who: ME, text, when: 'Just now' }]));
    setJobs((list) =>
      list.map((item) => {
        const entry = entries.get(item.code);
        if (!entry) return item;
        const next: Job = { ...item, ...patch, activity: [entry, ...item.activity] };
        saveJob(next);
        return next;
      }),
    );
    selection.clear();
    toast.undo(patch.status ? `Moved ${jobsWord(targets.length)} to ${STATUS[patch.status].label}` : `Gave ${jobsWord(targets.length)} to ${patch.assignee}`, () => {
      setJobs((list) =>
        list.map((item) => {
          const entry = entries.get(item.code);
          const was = before.get(item.code);
          if (!entry || !was) return item;
          const next: Job = { ...item, ...was, activity: item.activity.filter((line) => line !== entry) };
          saveJob(next);
          return next;
        }),
      );
      selection.set(ticks);
    });
  };
  const archiveBulk = () => {
    const ticks = selection.state;
    const removed = ticked()
      .map((job) => removeJob(job.code))
      .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
    if (!removed.length) return;
    setJobs(getJobs());
    selection.clear();
    toast.undo(`Archived ${jobsWord(removed.length)}`, () => {
      // Put back in the order they left, so each lands at its own index.
      [...removed].reverse().forEach((entry) => restoreJob(entry.job, entry.index));
      setJobs(getJobs());
      selection.set(ticks);
    });
  };

  // The command menu (W3-32, D-94 proposed): "Actions for 3 jobs" while rows are ticked, else
  // "Actions for J-2418", the highlighted job. Each action is the row menu's or the bulk bar's, so it
  // applies at once with its Undo toast; the menu runs it after it closes, so the toast lands here.
  // Delete is not offered: it confirms first, from the row menu or the bulk bar (D-81).
  const commandActions = React.useRef({ applyBulk, archive, archiveBulk, change, copyLink, openJob });
  commandActions.current = { applyBulk, archive, archiveBulk, change, copyLink, openJob };
  const ownersKey = owners.map((owner) => owner.value).join('|');
  const commandContext = React.useMemo(() => {
    const act = commandActions.current;
    const statusList = (current: string | null, apply: (status: StatusId) => void) => (): CommandMenuItem[] =>
      STATUS_ORDER.map((id) => ({
        id: `status:${id}`,
        label: STATUS[id].label,
        group: 'context',
        disabled: id === current ? 'Current status' : undefined,
        run: () => apply(id),
      }));
    const ownerList = (current: string | null, apply: (owner: string) => void) => (): CommandMenuItem[] =>
      ownersKey.split('|').map((name) => ({
        id: `owner:${name}`,
        label: name,
        group: 'context',
        disabled: name === current ? 'Already the owner' : undefined,
        run: () => apply(name),
      }));
    if (selection.count > 0) {
      return {
        label: jobsWord(selection.count),
        items: [
          { id: 'jobs:status', label: 'Change status…', group: 'context', icon: <ArrowRightLeft aria-hidden="true" />, keywords: ['move', 'statut'], children: statusList(null, (status) => commandActions.current.applyBulk({ status })) },
          { id: 'jobs:assign', label: 'Assign to…', group: 'context', icon: <UserRound aria-hidden="true" />, keywords: ['owner', 'assigner'], children: ownerList(null, (assignee) => commandActions.current.applyBulk({ assignee })) },
          { id: 'jobs:archive', label: `Archive ${jobsWord(selection.count)}`, group: 'context', icon: <Archive aria-hidden="true" />, keywords: ['archiver'], run: () => commandActions.current.archiveBulk() },
        ] satisfies CommandMenuItem[],
      };
    }
    if (!selectedJob || !visible.some((job) => job.code === selectedJob.code)) return null;
    const job = selectedJob;
    return {
      label: job.code,
      items: [
        { id: 'job:open', label: `Open ${job.code}`, group: 'context', description: job.title, icon: <ArrowUpRight aria-hidden="true" />, keywords: ['peek', 'ouvrir'], run: () => act.openJob(job.code) },
        { id: 'job:status', label: 'Change status…', group: 'context', icon: <ArrowRightLeft aria-hidden="true" />, keywords: ['move', 'statut'], children: statusList(job.status, (status) => void commandActions.current.change(job, { status })) },
        { id: 'job:assign', label: 'Assign to…', group: 'context', icon: <UserRound aria-hidden="true" />, keywords: ['owner', 'assigner'], children: ownerList(job.assignee, (assignee) => void commandActions.current.change(job, { assignee })) },
        { id: 'job:link', label: 'Copy link', group: 'context', icon: <Link2 aria-hidden="true" />, keywords: ['copier', 'lien'], run: () => commandActions.current.copyLink(job.code) },
        { id: 'job:archive', label: `Archive ${job.code}`, group: 'context', icon: <Archive aria-hidden="true" />, keywords: ['archiver'], run: () => commandActions.current.archive(job.code) },
      ] satisfies CommandMenuItem[],
    };
    // The list's codes stand for "visible": a filter that hides the highlighted job drops its actions.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selection.count, selectedJob, ownersKey, visible.map((job) => job.code).join('|')]);
  useCommandContext(commandContext, [commandContext]);

  // S and A: the status or the owner, for the ticked rows (the bulk bar's Pickers), else for the
  // highlighted one (its row's Pickers). Single keys: they stand down while typing, in a dialog or a
  // menu, and when the person turned them off (D-88).
  const [bulkOpen, setBulkOpen] = React.useState<string | null>(null);
  const [rowPicker, setRowPicker] = React.useState<{ code: string; which: 'status' | 'owner' } | null>(null);
  const openPicker = (which: 'status' | 'owner') => {
    if (selection.count > 0) {
      setBulkOpen(which === 'status' ? 'move' : 'assign');
      return true;
    }
    if (index < 0) return false;
    setRowPicker({ code: selected, which });
    return true;
  };
  useShortcut('s', () => openPicker('status'));
  useShortcut('a', () => openPicker('owner'));

  const peek = selectedJob ? (
    <JobPeek
      key={selectedJob.code}
      job={selectedJob}
      position={index + 1}
      count={visible.length}
      pending={pending.includes(selectedJob.code)}
      onStep={step}
      onClose={closePeek}
      onAdvance={() => advance(selectedJob)}
      owners={owners}
      onChange={(patch) => change(selectedJob, patch)}
      inSheet={!wide}
    />
  ) : null;
  // The row's menu (W2-24, plan's queue context menu): a shortcut to what the peek and the record
  // offer, never the only path (D-78). Closing puts the focus back on the row, or on its neighbour
  // when the row has left the list.
  const menuJob = menuRow ? jobs.find((job) => job.code === menuRow) : undefined;
  const rowMenu = (
    <ContextMenuContent
      aria-label={`Actions for ${menuRow ?? ''}`}
      data-testid="queue-row-menu"
      finalFocus={() => titleOf(focusAfter.current ?? menuRow) ?? true}
    >
      {menuJob ? (
        <>
          <MenuGroup>
            <MenuLabel>{menuJob.code}</MenuLabel>
            <MenuItem icon={<ArrowUpRight />} onClick={() => openJob(menuJob.code)}>
              Open
            </MenuItem>
            <MenuSub>
              <MenuSubTrigger icon={<ArrowRightLeft />}>Move to</MenuSubTrigger>
              <MenuSubContent aria-label="Statuses">
                {STATUS_ORDER.map((id) => (
                  <MenuItem key={id} disabled={id === menuJob.status} onClick={() => void change(menuJob, { status: id })}>
                    {STATUS[id].label}
                  </MenuItem>
                ))}
              </MenuSubContent>
            </MenuSub>
            <MenuSub>
              <MenuSubTrigger icon={<UserRound />}>Assign to</MenuSubTrigger>
              <MenuSubContent aria-label="Owners">
                {owners.map((owner) => (
                  <MenuItem key={owner.value} disabled={owner.value === menuJob.assignee} onClick={() => void change(menuJob, { assignee: owner.value })}>
                    {owner.label}
                  </MenuItem>
                ))}
              </MenuSubContent>
            </MenuSub>
            <MenuItem icon={<Link2 />} onClick={() => copyLink(menuJob.code)}>
              Copy link
            </MenuItem>
            <MenuItem icon={<Archive />} onClick={() => archive(menuJob.code)}>
              Archive
            </MenuItem>
          </MenuGroup>
          <MenuSeparator />
          <MenuItem
            variant="destructive"
            icon={<Trash2 />}
            onClick={() => {
              focusAfter.current = menuJob.code;
              setDeleting([menuJob.code]);
            }}
          >
            Delete
          </MenuItem>
        </>
      ) : null}
    </ContextMenuContent>
  );
  const paneOpen = wide && peekOpen && peek !== null;
  const nav: NavProps = { current: view, jobs, onNavigate: navigate };
  const listed = view !== 'clients' && view !== 'supplies';

  return (
    <div>
      <AppShell className="oq-shell">
        <OpsSidebar {...nav} />

        {/* One row from md (ban 30); on a phone the search and the filters take a row of their own. */}
        <AppShellToolbar className="max-md:flex-wrap max-md:py-2">
          <OpsPhoneNav {...nav} />
          <h1 className="ud-h1 m-0 mr-auto min-w-0 truncate">{VIEW_TITLE[view]}</h1>
          {listed ? (
            <div className="flex items-center gap-2 max-md:basis-full">
              <Search label="Search jobs" landmark="Jobs" value={query} onValueChange={setQuery} formClassName="min-w-0 max-md:flex-1 md:w-56" />
              {/* A toolbar is a group of peers: ghost. "+ Filter" from 768px until a filter is set; the
                  phone's "Filters (n)" opens the drawer. */}
              <AddFilter bar={bar} className="shrink-0" />
              <FilterDrawer bar={bar} className="shrink-0">
                {/* Under 768px Display is a section of the Filters drawer, not a button (plan 3.7, D-91). */}
                <div className="border-t border-[var(--border)] pt-4">
                  <DisplayOptions inline views={views} groupBy={QUEUE_GROUPS} sortBy={QUEUE_SORTS} switches={QUEUE_SWITCHES} lang="en" />
                </div>
              </FilterDrawer>
            </div>
          ) : null}
        </AppShellToolbar>

        <AppShellPanes className={paneOpen ? 'md:grid-cols-[minmax(0,1fr)_var(--peek-width,20rem)]' : undefined}>
          <AppShellPane aria-label="Jobs" className="oq-list">
            {/* A column as tall as the pane, so the floating bulk bar sits at its foot (D-87). */}
            {/* Under 768px the bar is fixed to the screen's foot; the list keeps room for it (--bulk-bar-room). */}
            <div className="oq-content flex min-h-full flex-col">
              {listed ? (
                <>
                  {/* The view bar (W3-29, D-91): the saved views as link tabs, then Display (Shift+V). On a
                      phone Display is a section of the Filters drawer. The filter chips follow it (W3-20). */}
                  <div className="oq-view-bar flex min-h-11 items-center gap-2 border-b border-[var(--border)] px-[var(--cell-padding-x,1rem)]">
                    <ViewTabs views={views} lang="en" className="min-w-0 flex-1" data-testid="queue-views" />
                    <DisplayOptions views={views} groupBy={QUEUE_GROUPS} sortBy={QUEUE_SORTS} switches={QUEUE_SWITCHES} lang="en" className="max-md:hidden" />
                  </div>
                  <FilterBar bar={bar} count={visible.length} className="border-b border-[var(--border)]" data-testid="queue-filter-bar" />
                  <div className={`flex min-h-[var(--touch-target-min)] items-center gap-4 border-b border-[var(--border)] px-[var(--cell-padding-x,1rem)] ${SMALL} ${MUTED}`}>
                    <p className="m-0 mr-auto"><span className={NUM}>{visible.length}</span> {visible.length === 1 ? 'job' : 'jobs'}, {sortWords}</p>
                    <span className="max-lg:hidden"><ShortcutHint /></span>
                  </div>
                  {visible.length ? (
                    <ContextMenu>
                    {/* display: contents, so the list keeps its place; the events still bubble here. */}
                    <ContextMenuTrigger
                      className="contents"
                      onContextMenu={(event) => {
                        const code = (event.target as HTMLElement).closest('li[data-job]')?.getAttribute('data-job') ?? null;
                        if (!code) {
                          (event as unknown as { preventBaseUIHandler?: () => void }).preventBaseUIHandler?.();
                          return;
                        }
                        focusAfter.current = null;
                        setMenuRow(code);
                      }}
                      // A long press opens on Base UI's own timer and sends no contextmenu (iOS sends
                      // none at all), so the row is read on the touch too.
                      onTouchStart={(event) => {
                        const code = (event.target as HTMLElement).closest('li[data-job]')?.getAttribute('data-job') ?? null;
                        if (!code) {
                          setMenuRow(null);
                          (event as unknown as { preventBaseUIHandler?: () => void }).preventBaseUIHandler?.();
                          return;
                        }
                        focusAfter.current = null;
                        setMenuRow(code);
                      }}
                    >
                    {/* The show-less row (D-75): title, due or Overdue, the status as its one box, the
                        owner. A press on the row opens the peek; the two Pickers work in place. */}
                    <ListRows
                      id={LIST_ID}
                      aria-label={VIEW_TITLE[view]}
                      selection={selection}
                      // The peek keeps a job a filter hides, and the list then has no highlight; a job that
                      // left the list (archived, deleted) hands the highlight to its neighbour, and the peek
                      // follows.
                      highlight={index < 0 && selectedJob ? null : selected || null}
                      onHighlightChange={(code) => setSelected(code ?? '')}
                      onEscape={() => {
                        if (!peekOpen) return false;
                        closePeek();
                        return true;
                      }}
                      lang="en"
                    >
                      {renderRows((job) => (
                        <ListRow
                          key={job.code}
                          // data-job names the row for the list's one ContextMenu (W2-24).
                          data-job={job.code}
                          value={job.code}
                          title={job.title}
                          onOpen={() => openJob(job.code)}
                          current={peekOpen && job.code === selected}
                          meta={
                            <ListRowMeta className={`oq-due ${SMALL} ${MUTED}`}>
                              <DueDate job={job} />
                            </ListRowMeta>
                          }
                          controls={
                            <>
                              <Picker
                                label="Status"
                                trigger="ghost"
                                items={STATUS_OPTIONS}
                                value={job.status}
                                open={rowPicker?.code === job.code && rowPicker.which === 'status'}
                                onOpenChange={(open) => setRowPicker(open ? { code: job.code, which: 'status' } : null)}
                                onValueChange={(next) => (next ? change(job, { status: next as StatusId }) : undefined)}
                                renderValue={(chosen) => (chosen[0] ? <JobStatus status={chosen[0].value as StatusId} /> : null)}
                                className="oq-status mx-0 w-auto py-0"
                                data-testid="row-status"
                              />
                              <Picker
                                label="Owner"
                                trigger="ghost"
                                items={owners}
                                value={job.assignee}
                                open={rowPicker?.code === job.code && rowPicker.which === 'owner'}
                                onOpenChange={(open) => setRowPicker(open ? { code: job.code, which: 'owner' } : null)}
                                onValueChange={(next) => (next ? change(job, { assignee: next }) : undefined)}
                                renderValue={(chosen) => (chosen[0] ? <Person name={chosen[0].label} /> : null)}
                                className={`oq-owner mx-0 w-auto py-0 ${SMALL}`}
                                data-testid="row-owner"
                              />
                            </>
                          }
                        />
                      ))}
                    </ListRows>
                    </ContextMenuTrigger>
                    {rowMenu}
                    </ContextMenu>
                  ) : (
                    <div className="p-[var(--surface-padding,1rem)]">
                      <EmptyState
                        cause="no-results"
                        lang="en"
                        title="No jobs match"
                        description={needle ? `Nothing in ${VIEW_TITLE[view].toLowerCase()} matches "${query.trim()}".` : 'No job in this view matches these filters.'}
                        action={<Button variant="secondary" onClick={() => views.update((state) => ({ ...state, q: '', filters: [] }))}>Clear filters</Button>}
                      />
                    </div>
                  )}
                  {/* After the list, so Tab reaches it; it never takes the focus when it shows. */}
                  <BulkBar
                    selection={selection}
                    listId={LIST_ID}
                    lang="en"
                    words={{ group: (count) => `Actions for ${jobsWord(count)}`, count: (count) => `${count} selected` }}
                    openAction={bulkOpen}
                    onOpenActionChange={setBulkOpen}
                    // Move and Assign in the bar; Archive goes with Delete in "•••", the two that take
                    // rows away (Δ-150).
                    visible={{ desk: 2, phone: 1 }}
                    className="mt-auto mb-[var(--space-4)]"
                    data-testid="queue-bulk-bar"
                    actions={[
                      {
                        id: 'move',
                        label: 'Move to',
                        icon: <ArrowRightLeft />,
                        options: STATUS_OPTIONS,
                        onPick: (status) => applyBulk({ status: status as StatusId }),
                      },
                      {
                        id: 'assign',
                        label: 'Assign to',
                        icon: <UserRound />,
                        options: owners,
                        onPick: (owner) => applyBulk({ assignee: owner }),
                      },
                      { id: 'archive', label: 'Archive', icon: <Archive />, onSelect: archiveBulk },
                      {
                        id: 'delete',
                        label: 'Delete',
                        icon: <Trash2 />,
                        destructive: true,
                        onSelect: () => {
                          focusAfter.current = null;
                          setDeleting(ticked().map((job) => job.code));
                        },
                      },
                    ]}
                  />
                </>
              ) : (
                <div className="p-[var(--surface-padding,1rem)]">
                  <EmptyState
                    cause="nothing-yet"
                    lang="en"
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

      {/* A delete cannot come back: it confirms first and is not on the undo stack (D-81). */}
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => (open ? undefined : setDeleting(null))}
        title={deleting && deleting.length > 1 ? `Delete ${jobsWord(deleting.length)}` : `Delete ${deleting?.[0] ?? ''}`}
        description={deleting && deleting.length > 1 ? 'The jobs, their lines and their files do not come back. Archive keeps them instead.' : 'The job, its lines and its files do not come back. Archive keeps it instead.'}
        onConfirm={() => (deleting ? remove(deleting) : undefined)}
        finalFocus={() => titleOf(focusAfter.current) ?? undefined}
      />

      {/* Idle until a commit lands; outside every gap, so it takes no room. */}
      <p role="status" className="sr-only">{announcement}</p>
    </div>
  );
}
