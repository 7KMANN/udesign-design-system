// Proposal page (ECH-527): the job queue with a side peek, the Linear and GitHub issue-list
// pattern, built only from registry components so every token set and proposal restyles it.
// The row shows less (D-75, Kaleb 2026-12-12: "E. Show less (Recommended)"): title, due or Overdue,
// the status as its one box, and the owner. Code, client, methods and quantity are in the peek and
// the record; the method is a filter, not a label on every row.
// The list is ListRows (W3-07, D-86 proposed; Kaleb, Q2: "Title opens, controls work (Recommended)"):
// a press on a row opens its peek, the status and the owner are ghost Pickers that work in place, J
// and K move a highlight apart from the ticks, and ticked rows bring the floating bulk bar.
// The peek is the registry's Peek (W4-15, D-96 proposed): docked beside the list from 1024px, floating
// over it from 768, a full-height drawer on a phone; ?item= in the address, so Back closes it. It is
// the home of what left the row: the code, the client, the methods, the quantity.
// Wave 4 slice 5 (W4-28, W4-29, Δ-210 proposed): the top is AppShellHeader with Breadcrumbs, the
// sidebar folds to the rail by its toggle or Ctrl+\ (useSidebarMode, kept per person), the peek's due
// date is a DatePicker chip and its activity the condensed Timeline.
// Geometry reads the token hooks: --nav-item-height, --row-height, --cell-padding-x,
// --peek-width, --content-max, --surface-padding, --toolbar-height, --shell-inset, --sidebar-rail-width.
// Sample data only: a fictional decoration shop, see queue-data.ts.
import * as React from 'react';
import {
  Archive,
  ArrowRightLeft,
  ArrowUpRight,
  Calculator,
  CircleCheck,
  Factory,
  FileText,
  Hourglass,
  Kanban,
  Link2,
  ListTodo,
  type LucideIcon,
  Menu,
  Package,
  Receipt,
  Trash2,
  UserRound,
  Users,
  MoreHorizontal,
} from 'lucide-react';
import { AppShell, AppShellHeader, AppShellPane, AppShellPanes, AppShellSidebar } from '@/components/ui/app-shell';
import { Avatar } from '@/components/ui/avatar';
import { type BreadcrumbLinkProps, Breadcrumbs } from '@/components/ui/breadcrumbs';
import { BulkBar } from '@/components/ui/bulk-bar';
import { Button } from '@/components/ui/button';
import { useCommandContext, type CommandMenuItem } from '@/components/ui/command-menu';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from '@/components/ui/context-menu';
import { formatDay } from '@/components/ui/date-core';
import { DatePicker } from '@/components/ui/date-picker';
import { DisplayOptions } from '@/components/ui/display-options';
import { DueDate as DueMark } from '@/components/ui/due-date';
import { DescriptionDetails, DescriptionList, DescriptionTerm } from '@/components/ui/description-list';
import { EmptyState } from '@/components/ui/empty-state';
import { AddFilter, FilterBar, type FilterBarField, FilterDrawer, useFilterBar } from '@/components/ui/filter-bar';
import { ListRow, ListRowGroup, ListRowMeta, ListRows } from '@/components/ui/list-row';
import { Lockup } from '@/components/ui/lockup';
import { Menu as ActionMenu, MenuContent, MenuGroup, MenuItem, MenuLabel, MenuSeparator, MenuSub, MenuSubContent, MenuSubTrigger, MenuTrigger } from '@/components/ui/menu';
import { NavGroup, NavItem, SidebarToggle, useSidebarMode, type UseSidebarModeResult } from '@/components/ui/nav-item';
import { Peek, PeekBody, PeekSection, PeekTitle, usePeek } from '@/components/ui/peek';
import { Picker, type PickerOption } from '@/components/ui/picker';
import { ViewTabs } from '@/components/ui/saved-views';
import { Search } from '@/components/ui/search';
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { StatusBadge } from '@/components/ui/status-badge';
import { Timeline } from '@/components/ui/timeline';
import { toast } from '@/components/ui/toaster';
import { useSelection } from '@/components/ui/use-selection';
import { useShortcut } from '@/components/ui/use-shortcut';
import { useViewState } from '@/components/ui/use-view-state';
import {
  clearPendingView,
  getJobs,
  getPendingView,
  isOpen,
  type Job,
  ME,
  type Method,
  methods,
  nextAction,
  nextStep,
  openOpsPage,
  openQueue,
  openRecord,
  type OpsPageId,
  PAYMENT,
  quantity,
  removeJob,
  restoreJob,
  saveJob,
  sizeRun,
  STATUS,
  STATUS_ORDER,
  type StatusId,
  TODAY,
  type ViewId,
} from './queue-data';
import { ActivityTimeline } from './activity';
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

// Wave 5 slice 1 (W5-01): Board and Costs open pages of their own (slices 3 and 4 build them).
export type NavId = ViewId | 'board' | 'costs';
type NavItem = { id: NavId; label: string; icon: LucideIcon; count?: (jobs: Job[]) => number; page?: OpsPageId };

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
      { id: 'board', label: 'Board', icon: Kanban, page: 'ops-board' },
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
      { id: 'costs', label: 'Costs', icon: Calculator, page: 'ops-costs' },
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

type NavProps = { current: NavId; jobs: Job[]; onNavigate: (view: ViewId) => void };

function OpsNav({ current, jobs, onNavigate, inSheet = false }: NavProps & { inSheet?: boolean }) {
  return (
    <nav aria-label="Main" className={inSheet ? 'grid gap-3' : 'grid gap-3 p-2'}>
      {NAV.map(({ group, items }) => (
        // A group heading folds its items away (NavGroup, W1-11).
        <NavGroup key={group} label={group}>
          {items.map(({ id: view, label, icon: Icon, count, page }) => {
            // Navigation is chrome: never the accent. NavItem marks the current page as a tab of
            // the work panel; its Counter renders nothing for an empty count.
            const item = (
              <NavItem key={view} current={view === current} icon={<Icon aria-hidden="true" />} count={count?.(jobs)} onClick={() => (page ? openOpsPage(page) : onNavigate(view as ViewId))}>
                {label}
              </NavItem>
            );
            return inSheet ? <SheetClose key={view} render={item} /> : item;
          })}
        </NavGroup>
      ))}
    </nav>
  );
}

/** The sidebar's id: the rail's toggle controls it (aria-controls). */
export const OPS_SIDEBAR = 'ops-sidebar';

/**
 * The sidebar from md: the lockup in a row as tall as the toolbar beside it, then the nav. Folded to
 * the rail (W4-28, D-103), the lockup is its mark alone, centred; the nav's labels and counts leave
 * the sight and show in each item's tooltip (dist/tokens.css draws the rail).
 */
export function OpsSidebar({ folded = false, ...props }: NavProps & { folded?: boolean }) {
  return (
    <AppShellSidebar id={OPS_SIDEBAR} aria-label="Workspace">
      {/* As tall as the toolbar plus the inset above it, so the two rules line up under any proposal. */}
      <div className={`flex min-h-[calc(var(--toolbar-height,var(--control-height))+var(--shell-inset,0px))] items-center border-b border-[var(--sidebar-border)] ${folded ? 'justify-center' : 'px-4'}`}>
        <Lockup variant={folded ? 'mark' : 'full'} className="h-6" />
      </div>
      <OpsNav {...props} />
    </AppShellSidebar>
  );
}

/** The rail's toggle (W4-28): from 768px, where the phone's menu button sits under it. Ctrl+\ too. */
export function OpsSidebarToggle({ sidebar }: { sidebar: UseSidebarModeResult }) {
  return <SidebarToggle folded={sidebar.folded} onToggle={sidebar.toggle} controls={OPS_SIDEBAR} lang="en" className="max-md:hidden" />;
}

/** The address of the queue's page in this preview, kept with the page's look (design, theme). */
export function queueHref() {
  const url = new URL(window.location.href);
  url.searchParams.set('page', 'ops-queue');
  url.searchParams.delete('item');
  return `${url.pathname}${url.search}`;
}

/** The breadcrumbs' link: a real address, followed through the showcase's own router (ban 17). */
export function OpsCrumbLink({ href, className, children }: BreadcrumbLinkProps) {
  return (
    <a
      href={href}
      className={className}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        event.preventDefault();
        openQueue('queue');
      }}
    >
      {children}
    </a>
  );
}

/** Phones: the sidebar hides and the same nav opens from a menu button, first in the toolbar. */
export function OpsPhoneNav(props: NavProps) {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="ghost" size="icon" className="shrink-0 md:hidden" aria-label="Menu" />}>
          <Menu className="size-5" aria-hidden="true" />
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

/**
 * The queue's due mark is the registry's (W4-06, D-99; Δ-195): the row form in a row ("Overdue",
 * "Today", "Soon" or the date), the full form in the peek and the record ("Overdue · Wed, Dec 9").
 * Overdue is the one exception in a row (D-75): the warning tone's fixed icon and the word, never a
 * box; a date that is not late, today's included, is plain text. A finished job drops the status.
 */
export function DueDate({ job, form = 'row' }: { job: Job; form?: 'row' | 'full' }) {
  const done = job.status === 'ready' || job.status === 'picked-up';
  return <DueMark value={job.due} done={done} today={TODAY} form={form} lang="en" />;
}

export function Person({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' }) {
  // The name always stands beside the avatar; the avatar is decorative. A row's is 24px (W4-14, D-104).
  // The board's card shows its owner the same way (Kaleb, question 73: "Show the first name beside
  // it"). At most as wide as what holds it, so a narrow card or column cuts the name with an ellipsis.
  return (
    <span className="inline-flex min-w-0 max-w-full items-center gap-2">
      <Avatar name={name} size={size} />
      <span className="oq-person-name truncate">{name}</span>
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

// The keys of the list (W3-07): J and K move, X ticks, Enter opens, Escape closes. The list names them
// in aria-keyshortcuts, and the command menu and the help sheet list them; the band above the rows shows
// no keycap legend (v5.2.0, P-04): five boxes a regular reads once and never needs again.
const LIST_KEYS = 'J K X Enter Escape';

// ---------------------------------------------------------------------------
// The peek's body (W4-15): the registry Peek draws the header (the position, Previous and Next, Open
// the page, Copy link, Close), its three modes and ?item= in the address. Here: the code and the
// title, the hot properties (the status and the owner as ghost Pickers, the due date as a ghost DatePicker
// chip, W4-29), the next step and its one accent, the facts in a dense list (what left the row,
// D-75), and the activity as the condensed Timeline (W4-29, D-101).

/** What a person changes in place: on the peek and the row, and the due date on the peek. */
type JobPatch = Partial<Pick<Job, 'status' | 'assignee' | 'due'>>;

export type PeekBodyProps = {
  job: Job;
  pending: boolean;
  owners: PickerOption[];
  onAdvance: () => void;
  /** Saves a status, an owner or a due date. The control shows it at once and puts it back if this rejects. */
  onChange: (patch: JobPatch) => Promise<void>;
};

/** A job that is ready or picked up is done: its due date drops the status (D-99). */
const isDone = (job: Job) => job.status === 'ready' || job.status === 'picked-up';

export function JobPeekBody({ job, pending, owners, onAdvance, onChange }: PeekBodyProps) {
  const action = nextAction(job);
  return (
    <PeekBody>
      <div className="grid gap-2">
        <PeekTitle code={job.code}>{job.title}</PeekTitle>
        {/* The hot properties, ghost Pickers (W2-17): the status stays the one box, a press changes it. */}
        {/* Each ghost Picker reaches 8px out to its hover box (picker.tsx), so its words line up on the
            title; the second one gives that back as its gap. */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <Picker
            label="Status"
            trigger="ghost"
            items={STATUS_OPTIONS}
            value={job.status}
            onValueChange={(next) => (next ? onChange({ status: next as StatusId }) : undefined)}
            renderValue={(chosen) => (chosen[0] ? <JobStatus status={chosen[0].value as StatusId} /> : null)}
            className="w-auto"
            data-testid="peek-status"
          />
          <Picker
            label="Owner"
            trigger="ghost"
            items={owners}
            value={job.assignee}
            onValueChange={(next) => (next ? onChange({ assignee: next }) : undefined)}
            renderValue={(chosen) => (chosen[0] ? <Person name={chosen[0].label} size="sm" /> : null)}
            className={`w-auto ${SMALL}`}
            data-testid="peek-owner"
          />
          {/* The due date (W4-29, D-100): the DueDate words and the date (the full form, Δ-195: the
              peek is where the date shows); a typed day, a preset or the month. Ghost, as the
              status and the owner beside it and as in the record (Kaleb, question 121, option b). */}
          <DatePicker
            label="Due"
            trigger="ghost"
            due
            dueForm="full"
            done={isDone(job)}
            value={job.due}
            required
            today={TODAY}
            lang="en"
            onValueChange={(next) => (next && next !== job.due ? onChange({ due: next }) : undefined)}
            className={`w-auto ${SMALL}`}
            data-testid="peek-due"
          />
        </div>
      </div>

      <PeekSection title="Next step">
        <p className="m-0 font-medium">{nextStep(job)}</p>
        {/* The peek's one accent-filled control: it commits work. */}
        {action ? <Button className="justify-self-start" pending={pending} onClick={onAdvance}>{action.label}</Button> : null}
      </PeekSection>

      {/* What left the row (D-75, Kaleb: "E. Show less (Recommended)"), in the dense list (W4-13, D-98). */}
      <PeekSection title="Details">
        <DescriptionList variant="dense">
          <DescriptionTerm>Client</DescriptionTerm>
          <DescriptionDetails>{job.client}, {job.contact}</DescriptionDetails>
          <DescriptionTerm>Method</DescriptionTerm>
          <DescriptionDetails>{methodWords(job)}</DescriptionDetails>
          <DescriptionTerm>Quantity</DescriptionTerm>
          <DescriptionDetails><span className={NUM}>{quantity(job)}</span> pieces</DescriptionDetails>
          <DescriptionTerm>Sizes</DescriptionTerm>
          <DescriptionDetails className={NUM}>{sizeRun(job)}</DescriptionDetails>
          {/* The due date is the chip above (W4-29): shown once. */}
          <DescriptionTerm>Payment</DescriptionTerm>
          <DescriptionDetails>{PAYMENT[job.payment]}</DescriptionDetails>
        </DescriptionList>
      </PeekSection>

      {/* The last four lines, condensed (16px badges), the days under the section's h3; the record's
          Activity tab holds the rest. */}
      <PeekSection title="Activity">
        <Timeline condensed lang="en" data-testid="peek-timeline">
          <ActivityTimeline entries={job.activity.slice(0, 4)} level={4} />
        </Timeline>
      </PeekSection>
    </PeekBody>
  );
}

// ---------------------------------------------------------------------------

/** From 1024px the queue opens on a job in its peek, so the screen shows its pattern (W4-15). */
const DESK = '(min-width: 1024px)';
const FIRST_JOB = 'J-2418';

export function OpsQueue() {
  const timers = React.useRef<number[]>([]);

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
  // The highlight (J and K); the peek follows it while it shows, and the ticks are apart (useSelection).
  // From 1024px the queue opens on a job in its peek (below), so the highlight starts there.
  const [selected, setSelected] = React.useState(() => {
    const item = new URLSearchParams(window.location.search).get('item');
    return item ?? (window.matchMedia(DESK).matches ? FIRST_JOB : '');
  });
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
  // The count says what a filter or a search left of the view (P-04): "3 of 14 jobs". Unfiltered, the
  // list is the view and the band is gone; the sort is the Display menu's to say, and an empty result
  // is the empty state's.
  const inViewCount = jobs.filter((job) => inView[view](job) || (showCompleted && view === 'queue' && job.status === 'picked-up')).length;
  const narrowed = views.state.filters.length > 0 || Boolean(needle);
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
  const codesShown = visible.map((job) => job.code);
  const selection = useSelection({ ids: codesShown });

  // The peek (W4-15, D-96): ?item= in the address. A press on a row opens it and focuses its title,
  // Enter or O opens it and says it, Enter on the row it shows opens the record; Back closes it.
  const peek = usePeek({ ids: codesShown, onOpenPage: (code) => openRecord(code), rowTitle: titleOf });
  const peekJob = peek.item ? (jobs.find((job) => job.code === peek.item) ?? null) : null;
  // The showcase opens on J-2418 from 1024px when the address names no item, and writes it (a
  // replace: Back leaves the page, not the peek). When the address's filters leave J-2418 out, it
  // opens on the list's first row: the peek shows a row of its list, and usePeek closes any other once
  // the rows change (v5.1.0).
  React.useEffect(() => {
    const first = codesShown.includes(FIRST_JOB) ? FIRST_JOB : codesShown[0];
    if (!peek.item && window.matchMedia(DESK).matches && first) peek.step(first);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // The highlight follows the item the peek shows: Previous, Next, Back and Forward.
  React.useEffect(() => {
    if (peek.item && peek.item !== selected && codesShown.includes(peek.item)) setSelected(peek.item);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [peek.item]);

  const openJob = (code: string) => {
    setSelected(code);
    peek.show(code);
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
  const change = (job: Job, patch: JobPatch) =>
    new Promise<void>((resolve) => {
      const timer = window.setTimeout(() => {
        const due = patch.due ? formatDay(patch.due, TODAY, 'en') : '';
        const text = patch.status ? `moved it to ${STATUS[patch.status].label}` : patch.assignee ? `gave it to ${patch.assignee}` : `moved the due date to ${due}`;
        const entry = { who: ME, text, when: 'Just now' };
        const before = { status: job.status, assignee: job.assignee, due: job.due };
        setJobs((list) =>
          list.map((item) => {
            if (item.code !== job.code) return item;
            const next: Job = { ...item, ...patch, activity: [entry, ...item.activity] };
            saveJob(next);
            return next;
          }),
        );
        // The row no longer shows its code (D-75): the toast names the job by its title too, as Archive does.
        const said = patch.status ? `Moved ${job.code} to ${STATUS[patch.status].label}` : patch.assignee ? `Gave ${job.code} to ${patch.assignee}` : `Due ${due} on ${job.code}`;
        toast.undo(said, () => {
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

  // The peek's "•••": the row menu's actions that take the job away, so the peek holds them too (D-78).
  // Closing puts the focus where the row menu's does: Archive on the next row's title, Delete on the
  // job's row (the confirm then closes onto it, or onto its neighbour once deleted), Escape back on "•••".
  const peekMore = peekJob ? (
    <ActionMenu
      onOpenChange={(open) => {
        if (open) focusAfter.current = null;
      }}
    >
      <MenuTrigger render={<Button variant="ghost" size="icon" aria-label={`More actions for ${peekJob.code}`} data-testid="peek-more" />}>
        <MoreHorizontal aria-hidden="true" />
      </MenuTrigger>
      <MenuContent aria-label={`Actions for ${peekJob.code}`} finalFocus={() => titleOf(focusAfter.current) ?? true}>
        <MenuItem icon={<Archive />} onClick={() => archive(peekJob.code)}>
          Archive
        </MenuItem>
        <MenuSeparator />
        <MenuItem
          variant="destructive"
          icon={<Trash2 />}
          onClick={() => {
            focusAfter.current = peekJob.code;
            setDeleting([peekJob.code]);
          }}
        >
          Delete
        </MenuItem>
      </MenuContent>
    </ActionMenu>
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
  const nav: NavProps = { current: view, jobs, onNavigate: navigate };
  const listed = view !== 'clients' && view !== 'supplies';
  // The sidebar's mode, kept per person (W4-28, D-103): the toggle and Ctrl+\ fold it to the rail.
  const sidebar = useSidebarMode();

  return (
    <div>
      <AppShell className="oq-shell" sidebar={sidebar.mode}>
        <OpsSidebar {...nav} folded={sidebar.folded} />

        {/* The page's head (W4-29, D-102 proposed): one row from md (ban 30), the trail "Production /
            Job queue" naming the page, the search and the filters at its end; the h1 is the crumb's
            words for a screen reader. On a phone the menu button and the title, then the search and
            the filters on a row of their own (the header's accent row). */}
        <AppShellHeader
          breadcrumbs={
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <OpsPhoneNav {...nav} />
              <OpsSidebarToggle sidebar={sidebar} />
              <Breadcrumbs lang="en" className="max-md:hidden" items={[{ label: 'Production' }, { label: VIEW_TITLE[view] }]} />
              <h1 className="ud-h1 m-0 min-w-0 truncate md:sr-only">{VIEW_TITLE[view]}</h1>
            </div>
          }
          accent={listed ? (
            <div className="flex items-center gap-2">
              <Search label="Search jobs" landmark="Jobs" value={query} onValueChange={setQuery} formClassName="min-w-0 max-md:flex-1 md:w-40 lg:w-56" />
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
          ) : undefined}
        />

        <AppShellPanes>
          <AppShellPane aria-label="Jobs" className="oq-list">
            {/* A column as tall as the pane, so the floating bulk bar sits at its foot (D-87). */}
            {/* Under 768px the bar is fixed to the screen's foot; the list keeps room for it (--bulk-bar-room). */}
            <div className="oq-content flex min-h-full flex-col">
              {listed ? (
                <>
                  {/* The view bar (W3-29, D-91): the saved views as link tabs, then Display (Shift+V). On a
                      phone Display is a section of the Filters drawer. The filter chips follow it (W3-20). */}
                  <div className="oq-view-bar flex min-h-11 items-center gap-2 border-b border-[var(--border)] px-[var(--surface-padding,1rem)]">
                    <ViewTabs views={views} lang="en" className="min-w-0 flex-1" data-testid="queue-views" />
                    <DisplayOptions views={views} groupBy={QUEUE_GROUPS} sortBy={QUEUE_SORTS} switches={QUEUE_SWITCHES} lang="en" className="max-md:hidden" />
                  </div>
                  <FilterBar bar={bar} count={visible.length} className="border-b border-[var(--border)] px-[var(--surface-padding,1rem)]" data-testid="queue-filter-bar" />
                  {narrowed && visible.length ? (
                    <p data-testid="queue-count" className={`m-0 flex min-h-[var(--touch-target-min)] items-center border-b border-[var(--border)] px-[var(--surface-padding,1rem)] ${SMALL} ${MUTED}`}>
                      <span><span className={NUM}>{visible.length}</span> of <span className={NUM}>{inViewCount}</span> {inViewCount === 1 ? 'job' : 'jobs'}</span>
                    </p>
                  ) : null}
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
                      // The list takes the pane's free height, so the bulk bar rests at the pane's foot and
                      // keeps its own 16 above: the last row scrolls clear of it (v5.2.0 P-14).
                      className="grow"
                      aria-label={VIEW_TITLE[view]}
                      aria-keyshortcuts={LIST_KEYS}
                      selection={selection}
                      // The peek keeps a job a filter hides, and the list then has no highlight; a job that
                      // left the list (archived, deleted) hands the highlight to its neighbour, and the peek
                      // follows.
                      highlight={index < 0 && selectedJob ? null : selected || null}
                      onHighlightChange={(code) => {
                        setSelected(code ?? '');
                        // While the peek shows, it follows the highlight with no motion (W4-11).
                        peek.follow(code);
                      }}
                      onEscape={peek.escape}
                      lang="en"
                    >
                      {renderRows((job) => (
                        <ListRow
                          key={job.code}
                          // data-job names the row for the list's one ContextMenu (W2-24).
                          data-job={job.code}
                          value={job.code}
                          title={job.title}
                          onOpen={(event) => {
                            setSelected(job.code);
                            peek.openFromRow(job.code, event);
                          }}
                          current={peek.item === job.code}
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
                                renderValue={(chosen) => (chosen[0] ? <Person name={chosen[0].label} size="sm" /> : null)}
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
                        // The part writes the word for what is set (v5.2.0, P-22): a search alone is
                        // cleared by Clear search, anything with a filter by Clear filters.
                        clears={needle && views.state.filters.length === 0 ? 'search' : 'filters'}
                        onClear={() => views.update((state) => ({ ...state, q: '', filters: [] }))}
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
                    className="mb-[var(--space-4)]"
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

          {/* The peek (W4-15): last in the panes, which give it a column from 1024px (W4-04). */}
          <Peek {...peek.props} open={peekJob !== null} label={VIEW_TITLE[view]} more={peekMore} lang="en" data-testid="queue-peek">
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
