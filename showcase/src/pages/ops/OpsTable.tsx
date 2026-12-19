// Proposal page (ECH-527), "Table and density": the shop's production table, as
// GitHub Projects or Attio lay one out. Built only from registry components and
// semantic tokens, and every size it sets reads a token hook, so a proposal
// stylesheet loaded after dist/tokens.css restyles it without touching this file.
// Density is not a control of this page: it is the app's Appearance setting, set once on
// <html> (D-70, proposed). Here the showcase toolbar's Density control sets it; a product sets it
// from its settings page (examples/appearance-settings.tsx). Until the person chooses, this screen
// opens compact: its pane carries data-density-default="compact", which yields to any data-density
// on <html> (D-11 amended, Δ-106: "a product may ship compact as the default for its dense screens,
// like the production table").
import * as React from 'react';
import { Archive, ArrowRightLeft, Ellipsis, Link2, Menu as MenuIcon, SlidersHorizontal, Trash2, UserRound } from 'lucide-react';

import { AppShell, AppShellPane, AppShellPanes, AppShellSidebar, AppShellToolbar } from '@/components/ui/app-shell';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import type { ContextMenuContentProps } from '@/components/ui/context-menu';
import { DataTable, dataTableColumns, type DataTableMobileContext, type SortingState } from '@/components/ui/data-table';
import { DisplayOptions } from '@/components/ui/display-options';
import { IconButton } from '@/components/ui/icon-button';
import { AddFilter, FilterBar, type FilterBarField, FilterDrawer, useFilterBar } from '@/components/ui/filter-bar';
import { ListRow, ListRowMeta } from '@/components/ui/list-row';
import { Lockup } from '@/components/ui/lockup';
import { Menu, MenuContent, MenuGroup, MenuItem, MenuLabel, MenuSeparator, MenuSub, MenuSubContent, MenuSubTrigger, MenuTrigger } from '@/components/ui/menu';
import { NavItem } from '@/components/ui/nav-item';
import { Picker, type PickerOption } from '@/components/ui/picker';
import { ViewTabs } from '@/components/ui/saved-views';
import { Search } from '@/components/ui/search';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { StatusBadge } from '@/components/ui/status-badge';
import { toast } from '@/components/ui/toaster';
import { useSelection } from '@/components/ui/use-selection';
import { useViewState } from '@/components/ui/use-view-state';
import {
  formatCount,
  formatDue,
  formatMoney,
  isLate,
  JOBS,
  type Job,
  makeJobs,
  METHODS,
  STATIONS,
  STATUSES,
  type StatusKey,
  totalOf,
} from './table-data';
import { matchesTableFilters, TABLE_BUILT_IN, TABLE_COLUMNS, TABLE_FIELDS, TABLE_GROUPS, TABLE_SORT, TABLE_SORTS, tableColumnVisibility, tableViewStore } from './table-views';

type GroupBy = 'status' | 'method' | 'none';
type Change = { status: StatusKey } | { station: string };

// The production table's columns (W3-13): DataTable's typed helper, the meta its sticky code column,
// its figures and the group sums read (D-89).
const col = dataTableColumns<Job>();

/** &rows=N loads N seeded jobs (makeJobs), for the virtual rows; 30 by default, at most 100,000. */
function rowsParam(): number {
  const asked = Number(new URLSearchParams(window.location.search).get('rows'));
  return Number.isFinite(asked) && asked > 0 ? Math.min(Math.floor(asked), 100_000) : JOBS.length;
}

/** The phone list's page: pg in the address, since the showcase's own page param routes its pages (Δ-152). */
function readPhonePage(): number {
  const asked = Number.parseInt(new URLSearchParams(window.location.search).get('pg') ?? '', 10);
  return Number.isFinite(asked) && asked > 1 ? asked : 1;
}

// The view a page number belongs to, kept in the history entry beside it: a filter, the search or
// another view starts the list again at page 1, while a reload, Back and Forward keep the entry's page.
const PAGE_OF = 'udOpsTablePageOf';
const entryState = (): Record<string, unknown> => {
  const state: unknown = window.history.state;
  return typeof state === 'object' && state !== null ? (state as Record<string, unknown>) : {};
};

/** Writes pg (none for page 1), keeping every other param as it is, on the current history entry. */
function writePhonePage(next: number, of: string) {
  const pairs = window.location.search.replace(/^\?/, '').split('&').filter((pair) => pair && pair.split('=')[0] !== 'pg');
  if (next > 1) pairs.push(`pg=${next}`);
  const query = pairs.length ? `?${pairs.join('&')}` : '';
  window.history.replaceState({ ...entryState(), [PAGE_OF]: of }, '', `${window.location.pathname}${query}${window.location.hash}`);
}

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

/** The record page of a job: the showcase's ops-record page, keeping the other params (the title link). */
function recordHref(jobCode: string): string {
  const params = new URLSearchParams(window.location.search);
  params.set('page', 'ops-record');
  params.delete('rows');
  params.delete('pg');
  params.set('job', jobCode);
  return `?${params.toString()}`;
}

const SORT_NAMES: Record<string, string> = { code: 'code', client: 'client', qty: 'quantity', total: 'total', due: 'due date' };
/** The order in words: a date soonest or latest first, a name A to Z, a figure lowest or highest first. */
const sortOrderWords = (id: string, desc: boolean) =>
  id === 'due' ? (desc ? 'latest first' : 'soonest first') : id === 'code' || id === 'client' ? (desc ? 'Z to A' : 'A to Z') : desc ? 'highest first' : 'lowest first';
const statusOf = (key: StatusKey) => STATUSES.find((s) => s.key === key) ?? STATUSES[0];
const PENDING_MS = 600;
const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));
const STATUS_OPTIONS: PickerOption[] = STATUSES.map((s) => ({ value: s.key, label: s.label }));
const STATION_OPTIONS: PickerOption[] = STATIONS.map((s) => ({ value: s, label: s }));
// A Picker in a cell (W2-18): the chip's size and press, with no edge of its own, so the cell keeps the
// table's light lines and the status tag stays the one box (D-75; slice's reading, Δ-120). Its chevron
// shows on the row's hover, on focus, while open and on a touch screen, so thirty rows do not repeat it.
const cellPicker = [
  'border-transparent -my-1 -ml-2.5 max-w-[14rem] font-normal ![font-size:inherit] ![line-height:inherit]',
  '[&_[data-slot=picker-chevron]]:opacity-0 [tr:hover_&_[data-slot=picker-chevron]]:opacity-100 focus-visible:[&_[data-slot=picker-chevron]]:opacity-100',
  'data-[popup-open]:[&_[data-slot=picker-chevron]]:opacity-100 [@media(pointer:coarse)]:[&_[data-slot=picker-chevron]]:opacity-100',
].join(' ');

// The filters (W3-20, D-90 proposed): Status and Method as chips that exist only while set, "+ Filter"
// in the toolbar (the F key), "Filters (n)" and a bottom drawer under 768px. They and the search live
// in the address, written by the saved views (useViewState, W3-29); the showcase's own page param
// routes its pages, so the phone list's page number is pg.
const FILTER_FIELDS: FilterBarField[] = [
  { id: 'status', label: 'Status', kind: 'enum', options: STATUS_OPTIONS, plural: 'statuses' },
  { id: 'method', label: 'Method', kind: 'enum', options: METHODS.map((m) => ({ value: m, label: m })), plural: 'methods' },
];
/** The filters the bar shows as chips; the saved views own the rest (table-views.ts: Overdue's due date). */
const isChipField = (field: string) => FILTER_FIELDS.some((chip) => chip.id === field);

// Internal navigation goes through the app's link primitive (ban 17): replace this
// stub with next/link or react-router's Link.
const Link = (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => <a {...props} />;

// Figures outside a numeric TableCell use the numeric pair; codes use the data face.
const num = '[font-family:var(--font-numeric)] [font-variant-numeric:var(--font-numeric-variant)]';
const code = '[font-family:var(--font-data)]';

// Showcase glue. The preview box stands in for the browser window: from md the shell
// fills a fixed frame, as the task tool's does; below md the frame is the phone's
// viewport and scrolls, so the sticky bar sticks as it would on a phone. A device or
// compare frame (?embed=1) is a window of its own, so there the frame is the window.
const frame = 'relative h-[100svh] overflow-y-auto md:overflow-hidden md:[.showcase-preview_&]:h-[46rem]';
// AppShell sets the body size itself (W1-10).
const shellFit = 'min-h-full md:h-full [font-family:var(--font-body)]';


const SECTIONS = [
  { name: 'Today' },
  { name: 'Production', count: JOBS.length },
  { name: 'Orders', count: 14 },
  { name: 'Quotes', count: 5 },
  { name: 'Inventory' },
  { name: 'Clients' },
  { name: 'Invoices' },
];

// One nav, rendered in the sidebar from md and in the phone sheet below it.
function Nav({ current, onNavigate }: { current: string; onNavigate: (name: string) => void }) {
  return (
    <nav aria-label="Main" className="flex flex-col gap-px p-2">
      {SECTIONS.map((s) => (
        // Navigation is chrome, never the accent: NavItem marks the current page as a tab of the work panel.
        <NavItem
          key={s.name}
          current={s.name === current}
          count={s.count}
          render={
            <Link
              href={`#${s.name.toLowerCase()}`}
              onClick={(event) => {
                event.preventDefault();
                onNavigate(s.name);
              }}
            />
          }
        >
          {s.name}
        </NavItem>
      ))}
    </nav>
  );
}

function SidebarHead() {
  return (
    <div className="flex min-h-[var(--toolbar-height,var(--control-height))] items-center border-b border-[var(--sidebar-border)] px-[var(--toolbar-padding-x,1rem)]">
      <Lockup className="h-6" />
    </div>
  );
}

function StatusChip({ status }: { status: StatusKey }) {
  const s = statusOf(status);
  // The word carries the status; the tone only reinforces it (ban 11). The tag, no dot (D-72).
  return (
    <StatusBadge tone={s.tone}>
      {s.label}
    </StatusBadge>
  );
}

function Due({ job }: { job: Job }) {
  // The date is plain text; a missed one adds the one exception look (D-75): the warning tone's
  // fixed icon and the word, as the queue draws it, never a coloured word alone.
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span className={num}>{formatDue(job.due)}</span>
      {isLate(job) ? (
        <StatusBadge variant="icon" tone="warning">
          Overdue
        </StatusBadge>
      ) : null}
    </span>
  );
}

export function OpsTable() {
  // &rows=10000 loads a long seeded run for the virtual rows (W3-13, D-89); the default is the 30 jobs.
  const [jobs, setJobs] = React.useState<Job[]>(() => makeJobs(rowsParam()));
  // The jobs as they are now, for a change that waits before it lands (its undo restores what was).
  const jobsRef = React.useRef(jobs);
  jobsRef.current = jobs;
  // The rows a delete is asking about (W2-24): a ConfirmDialog, never an undo (D-81).
  const [deleting, setDeleting] = React.useState<string[] | null>(null);
  // Where the confirm closes onto: the row's checkbox it came from, or the bar.
  const returnTo = React.useRef<string | null>(null);
  // Saved views (W3-29, D-91): the filters, the search, the group, the sort and the visible columns
  // live in the address, the views in this browser's storage. Display writes them (ViewControls went).
  const views = useViewState({ store: tableViewStore, builtIn: TABLE_BUILT_IN, fields: TABLE_FIELDS, defaults: { sort: TABLE_SORT }, lang: 'en' });
  const query = views.state.q ?? '';
  const setQuery = (q: string) => views.update({ q });
  const groupBy: GroupBy = views.state.group === 'status' || views.state.group === 'method' ? views.state.group : 'none';
  // DataTable sorts by the view's sort, and a header writes it back. Each is kept by its value, so the
  // table's rows are not built again on every render (W3-14).
  const viewSort = views.state.sort ?? TABLE_SORT;
  const sorting = React.useMemo<SortingState>(() => [{ id: viewSort.id, desc: viewSort.desc }], [viewSort.id, viewSort.desc]);
  const setSorting = (next: SortingState) => views.update({ sort: next[0] ? { id: next[0].id, desc: next[0].desc } : undefined });
  const columnsKey = views.state.columns?.join(',');
  // The view's columns as DataTable's columnVisibility: each column it leaves out is hidden.
  const columnVisibility = React.useMemo(() => tableColumnVisibility(columnsKey === undefined ? undefined : columnsKey.split(',').filter(Boolean)), [columnsKey]);
  const [folded, setFolded] = React.useState<string[]>([]);
  // Under 768px the selection bar shows one action, as the bulk bar does (D-87).
  const phone = useMediaQuery('(max-width: 767.98px)');
  const [section, setSection] = React.useState('Production');
  const [navOpen, setNavOpen] = React.useState(false);
  const tableRef = React.useRef<HTMLDivElement>(null);
  const barRef = React.useRef<HTMLDivElement>(null);

  const needle = query.trim().toLowerCase();
  // The filters apply first, then the search (W3-20): both read the address through the view.
  const filtersKey = JSON.stringify(views.state.filters);

  // The phone list's page lives in the address as pg (DESIGN.md "Filters and views", W3-20), read on
  // every render, so Back and Forward (which render the views again) show their entry's page.
  const [, rerender] = React.useReducer((n: number) => n + 1, 0);
  const phonePage = readPhonePage();
  const pageOf = `${views.view.id}|${filtersKey}|${needle}`;
  const setPhonePage = (next: number) => {
    writePhonePage(next, pageOf);
    rerender();
  };
  React.useEffect(() => {
    // Once the saved views have loaded, so a view named in the address is the one the page belongs to.
    if (!views.ready) return;
    const of = entryState()[PAGE_OF];
    if (of === pageOf) return;
    // A link or a first visit adopts its page; a filter, the search or a view switch starts at page 1.
    writePhonePage(of === undefined ? readPhonePage() : 1, pageOf);
    rerender();
  }, [pageOf, views.ready]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const filters = React.useMemo(() => views.state.filters, [filtersKey]);
  const visible = React.useMemo(
    () =>
      jobs
        .filter((j) => matchesTableFilters(j, filters))
        .filter((j) => !needle || [j.code, j.client, j.garment, j.method, statusOf(j.status).label].some((v) => v.toLowerCase().includes(needle))),
    [jobs, filters, needle],
  );
  const ids = React.useMemo(() => visible.map((j) => j.code), [visible]);
  // The ticks (W3-02): one model for lists and tables; a filter drops the ticked rows it hides.
  const selection = useSelection({ ids });
  const selected = React.useMemo(() => new Set(selection.selectedIds), [selection.selectedIds]);
  const grouped = groupBy !== 'none';

  const jobsWordFor = (n: number) => `${formatCount(n)} ${n === 1 ? 'job' : 'jobs'}`;
  const bar = useFilterBar({
    fields: FILTER_FIELDS,
    value: filters.filter((filter) => isChipField(filter.field)),
    onValueChange: (next) => views.update((state) => ({ ...state, filters: [...state.filters.filter((filter) => !isChipField(filter.field)), ...next] })),
    lang: 'en',
    words: { result: jobsWordFor },
  });

  const pieces = visible.reduce((sum, j) => sum + j.qty, 0);
  const value = visible.reduce((sum, j) => sum + totalOf(j), 0);
  const count = selection.count;
  const jobsWord = (n: number) => `${formatCount(n)} ${n === 1 ? 'job' : 'jobs'}`;

  // Every change applies at once (D-79, Q3 "Apply now"): the Picker shows the new value while this
  // saves, and puts the old one back if it rejects. Then the toast offers Undo for 8s, and Ctrl+Z
  // puts every row of the change back after it closed (D-77, Kaleb, Q3: "Apply now, 8s Annuler
  // toast"). The toast says what changed, so the bar no longer repeats it (slice 3, Δ-127).
  const apply = async (codes: ReadonlySet<string>, change: Change) => {
    const before = new Map(jobsRef.current.filter((j) => codes.has(j.code)).map((j) => [j.code, { status: j.status, station: j.station }]));
    await wait(PENDING_MS);
    setJobs((prev) => prev.map((j) => (codes.has(j.code) ? { ...j, ...change } : j)));
    const n = codes.size;
    const what = n === 1 ? [...codes][0] : jobsWord(n);
    const said = 'status' in change ? `Moved ${what} to ${statusOf(change.status).label}` : `Assigned ${what} to ${change.station}`;
    toast.undo(said, () => {
      setJobs((prev) => prev.map((j) => (before.has(j.code) ? { ...j, ...before.get(j.code) } : j)));
    });
  };
  // Archive applies at once with its undo, which puts each row back where it was.
  const archive = (codes: ReadonlySet<string>) => {
    const list = jobsRef.current;
    const removed = list.map((job, index) => ({ job, index })).filter(({ job }) => codes.has(job.code));
    if (!removed.length) return;
    setJobs((prev) => prev.filter((j) => !codes.has(j.code)));
    const what = removed.length === 1 ? removed[0].job.code : jobsWord(removed.length);
    toast.undo(`Archived ${what}`, () => {
      setJobs((prev) => {
        const next = [...prev];
        for (const { job, index } of removed) if (!next.some((j) => j.code === job.code)) next.splice(Math.min(index, next.length), 0, job);
        return next;
      });
    });
    window.setTimeout(() => barRef.current?.focus(), 0);
  };
  // A delete runs after its confirm; it is not on the undo stack.
  const remove = async (codes: readonly string[]) => {
    await wait(PENDING_MS);
    const gone = new Set(codes);
    setJobs((prev) => prev.filter((j) => !gone.has(j.code)));
    const what = codes.length === 1 ? codes[0] : jobsWord(codes.length);
    toast(`Deleted ${what}`);
    window.setTimeout(() => barRef.current?.focus(), 0);
  };
  // The bulk bar's Pickers act on the ticked rows, then clear them; the focus goes to the bar, and the
  // toast says what changed.
  const applyBulk = async (change: Change) => {
    await apply(new Set(selected), change);
    selection.clear();
    window.setTimeout(() => barRef.current?.focus(), 0);
  };
  const ticked = jobs.filter((j) => selected.has(j.code));
  // The bulk Pickers show what the ticked rows share as chosen, and what only some of them have with
  // the mixed mark (PickerProps.mixed).
  const shared = (values: (string | undefined)[]) => {
    const present = Array.from(new Set(values.filter((v): v is string => !!v)));
    const all = present.length === 1 && values.every((v) => v === present[0]) ? present[0] : null;
    return { value: all, mixed: all ? [] : present };
  };
  const bulkStatus = shared(ticked.map((j) => j.status));
  const bulkStation = shared(ticked.map((j) => j.station));
  // On a ticked row the menu is the bulk bar's twin: it acts on every ticked row, then clears them.
  const codesFor = (job: Job): ReadonlySet<string> => (selected.has(job.code) ? selected : new Set([job.code]));
  const nameFor = (job: Job) => {
    const codes = codesFor(job);
    return codes.size > 1 ? jobsWord(codes.size) : job.code;
  };
  const deleteTitle = deleting ? (deleting.length === 1 ? `Delete ${deleting[0]}` : `Delete ${jobsWord(deleting.length)}`) : 'Delete';

  // The cells' Pickers call the latest apply; the columns stay one stable list (TanStack, D-89). The
  // widths are virtual mode's (table-layout: fixed, at least their sum): the grouped view, 1,154 with
  // the check and the "•••", fits the 1440 pane (the 30 rows size their own columns).
  const applyRef = React.useRef(apply);
  applyRef.current = apply;
  const columns = React.useMemo(
    () =>
      col.columns([
        col.accessor('code', { header: 'Code', meta: { sticky: 'start', width: 96, cellClassName: `whitespace-nowrap ${code}` } }),
        col.accessor('client', { header: 'Client', meta: { width: 140, cellClassName: 'whitespace-nowrap font-medium' } }),
        col.accessor('garment', { header: 'Garment', enableSorting: false, meta: { width: 160, cellClassName: 'whitespace-nowrap' } }),
        col.accessor('method', { header: 'Method', enableSorting: false, meta: { width: 104, groupOrder: METHODS, cellClassName: 'whitespace-nowrap' } }),
        col.accessor('qty', { header: 'Qty', meta: { numeric: true, width: 64 }, cell: (cell) => formatCount(cell.getValue()) }),
        col.accessor('unit', { header: 'Unit price', enableSorting: false, meta: { numeric: true, width: 96 }, cell: (cell) => formatMoney(cell.getValue()) }),
        col.accessor((job) => totalOf(job), {
          id: 'total',
          header: 'Total',
          // The group's sum sits in the Total column, so it reads down with the rows.
          meta: { numeric: true, width: 104, aggregate: 'sum', label: 'Total', formatAggregate: formatMoney, cellClassName: 'font-medium' },
          cell: (cell) => formatMoney(cell.getValue()),
        }),
        col.accessor('due', { header: 'Due', meta: { width: 150 }, cell: (cell) => <Due job={cell.row.original} /> }),
        // The station and the status change in place: a press on the chip opens its Picker, never the
        // row (Q2). No block padding: the chip is a control's height.
        col.accessor('station', {
          header: 'Station',
          enableSorting: false,
          meta: { width: 136, cellClassName: 'py-0' },
          cell: (cell) => {
            const job = cell.row.original;
            return (
              <Picker
                label={`Station of ${job.code}`}
                trigger="chip"
                items={STATION_OPTIONS}
                value={job.station ?? null}
                onValueChange={(next) => (next ? applyRef.current(new Set([job.code]), { station: next }) : undefined)}
                words={{ placeholder: 'None' }}
                className={cellPicker}
                data-testid={`station-${job.code}`}
              />
            );
          },
        }),
        col.accessor('status', {
          header: 'Status',
          enableSorting: false,
          meta: { width: 140, cellClassName: 'py-0', groupOrder: STATUSES.map((s) => s.key), groupLabel: (key) => <StatusChip status={key as StatusKey} /> },
          cell: (cell) => {
            const job = cell.row.original;
            return (
              <Picker
                label={`Status of ${job.code}`}
                trigger="chip"
                items={STATUS_OPTIONS}
                value={job.status}
                onValueChange={(next) => (next ? applyRef.current(new Set([job.code]), { status: next as StatusKey }) : undefined)}
                renderValue={(chosen) => (chosen[0] ? <StatusChip status={chosen[0].value as StatusKey} /> : null)}
                className={cellPicker}
                data-testid={`status-${job.code}`}
              />
            );
          },
        }),
      ]),
    [],
  );

  // The row's menu (W2-18): the trailing "•••" and the context menu (right click, Shift+F10, the menu
  // key or a long press) hold the same items, and act on the ticked rows when the row is one of them.
  const rowActions = (job: Job) => {
    const codes = codesFor(job);
    const many = codes.size > 1;
    const onTicked = selected.has(job.code);
    const menuApply = (change: Change) => void (onTicked ? applyBulk(change) : apply(new Set(codes), change));
    return (
      <>
        <MenuGroup>
          <MenuLabel>{nameFor(job)}</MenuLabel>
          <MenuSub>
            <MenuSubTrigger icon={<ArrowRightLeft />}>{many ? `Move ${jobsWord(codes.size)} to` : 'Move to'}</MenuSubTrigger>
            <MenuSubContent aria-label="Statuses">
              {STATUSES.map((s) => (
                <MenuItem key={s.key} onClick={() => menuApply({ status: s.key })}>
                  {s.label}
                </MenuItem>
              ))}
            </MenuSubContent>
          </MenuSub>
          <MenuSub>
            <MenuSubTrigger icon={<UserRound />}>{many ? `Assign ${jobsWord(codes.size)} to` : 'Assign to'}</MenuSubTrigger>
            <MenuSubContent aria-label="Stations">
              {STATIONS.map((station) => (
                <MenuItem key={station} onClick={() => menuApply({ station })}>
                  {station}
                </MenuItem>
              ))}
            </MenuSubContent>
          </MenuSub>
        </MenuGroup>
        {codes.size === 1 ? (
          <>
            <MenuSeparator />
            <MenuItem
              icon={<Link2 />}
              onClick={() => {
                void navigator.clipboard?.writeText(`${window.location.origin}/jobs/${job.code}`).catch(() => undefined);
                toast.success('Link copied', { description: job.code });
              }}
            >
              Copy link
            </MenuItem>
          </>
        ) : null}
        {/* W2-24: Archive applies with its undo; Delete, last after a separator, confirms first. */}
        <MenuSeparator />
        <MenuItem icon={<Archive />} onClick={() => archive(new Set(codes))}>
          {many ? `Archive ${jobsWord(codes.size)}` : 'Archive'}
        </MenuItem>
        <MenuSeparator />
        <MenuItem
          variant="destructive"
          icon={<Trash2 />}
          onClick={() => {
            returnTo.current = job.code;
            setDeleting([...codes]);
          }}
        >
          {many ? `Delete ${jobsWord(codes.size)}` : 'Delete'}
        </MenuItem>
      </>
    );
  };

  // The phone sheet has no visible properties: a phone row always shows the client, the status and the
  // due date, so a column toggle there would change nothing but the view's saved state.
  const display = (inline: boolean) => (
    <DisplayOptions inline={inline} views={views} groupBy={TABLE_GROUPS} sortBy={TABLE_SORTS} columns={inline ? undefined : [...TABLE_COLUMNS]} lang="en" className={inline ? undefined : 'max-md:hidden'} />
  );
  const sortKey = sorting[0]?.id ?? 'due';
  const sortedDesc = Boolean(sorting[0]?.desc);

  // Below 768px: each job as a ListRow (W3-13), the title then the status as the one box and the due
  // date; the code, the client's figures and the station go to the record (Kaleb: "E. Show less").
  // The phone row (v5.2.0 P-20): the job is its title, the client a plain fact after it. Grouped by
  // status, the group's heading names the status, so the row does not repeat it.
  const phoneRow = (job: Job, { grouping }: DataTableMobileContext) => (
    <ListRow
      value={job.code}
      data-job={job.code}
      title={`${formatCount(job.qty)} × ${job.garment}`}
      titleText={job.code}
      href={recordHref(job.code)}
      meta={
        <>
          <ListRowMeta>{job.client}</ListRowMeta>
          {grouping === 'status' ? null : (
            <ListRowMeta>
              <StatusChip status={job.status} />
            </ListRowMeta>
          )}
          <ListRowMeta>
            <Due job={job} />
          </ListRowMeta>
        </>
      }
    />
  );

  return (
    <div className={frame}>
      <AppShell className={shellFit}>
        <AppShellSidebar>
          <SidebarHead />
          <Nav current={section} onNavigate={setSection} />
        </AppShellSidebar>

        {/* Wraps on phones only: from md the toolbar holds one row (ban 30), and what does not fit there moves into the view sheet. */}
        <AppShellToolbar className="max-md:flex-wrap max-md:py-2">
          <Sheet open={navOpen} onOpenChange={setNavOpen}>
            <SheetTrigger render={<IconButton variant="ghost" className="md:hidden" icon={<MenuIcon className="size-5" aria-hidden="true" />} label="Menu" />} />
            <SheetContent side="left" className="w-[min(20rem,85vw)] bg-[var(--sidebar)] text-[var(--sidebar-foreground)]">
              <SheetHeader>
                <SheetTitle>
                  <Lockup className="h-6" />
                </SheetTitle>
                <SheetDescription className="sr-only">Sections of the shop</SheetDescription>
              </SheetHeader>
              <Nav
                current={section}
                onNavigate={(name) => {
                  setSection(name);
                  setNavOpen(false);
                }}
              />
            </SheetContent>
          </Sheet>
          <h1 className="ud-h1 mr-auto">Production</h1>
          <Search
            label="Search jobs"
            landmark="Jobs"
            value={query}
            onValueChange={setQuery}
            formClassName="max-md:order-last max-md:basis-full md:w-56"
          />
          <AddFilter bar={bar} />
          <FilterDrawer bar={bar} />
        </AppShellToolbar>

        <AppShellPanes>
          {/* A named dense screen: compact by default, the person's Appearance choice wins (Δ-106).
              The pane paints the card from md, so the table's sticky parts take it (--table-fill). */}
          <AppShellPane aria-label="Jobs" data-density-default="compact" className="md:flex md:flex-col md:bg-[var(--card)] md:[--table-fill:var(--card)] md:overflow-hidden">
            {/* The view bar (W3-29, D-91): the saved views as link tabs, then Display (Shift+V). Under
                768px Display is a sheet with the same section. The filter chips follow it (W3-20). */}
            <div className="flex min-h-11 shrink-0 items-center gap-2 border-b border-[var(--border)] bg-[var(--card)] px-[var(--cell-padding-x,1rem)]">
              <ViewTabs views={views} lang="en" className="min-w-0 flex-1" />
              {display(false)}
              <Sheet>
                {/* A toolbar is a group of peers: ghost. */}
                <SheetTrigger render={<Button variant="ghost" className="shrink-0 md:hidden" data-testid="display-sheet" />}>
                  <SlidersHorizontal className="size-4" aria-hidden="true" />
                  Display
                </SheetTrigger>
                <SheetContent side="right" className="w-full sm:max-w-sm">
                  <SheetHeader>
                    <SheetTitle>Display</SheetTitle>
                    <SheetDescription>Changes apply at once.</SheetDescription>
                  </SheetHeader>
                  <div className="[&_[data-slot=display-options-section]>h3]:hidden">{display(true)}</div>
                </SheetContent>
              </Sheet>
            </div>
            <FilterBar bar={bar} count={visible.length} className="shrink-0 border-b border-[var(--border)] bg-[var(--card)]" data-testid="table-filter-bar" />
            {/* The view bar keeps one height in both states, so selecting rows never moves the table:
                its min-height is border-box, so it counts the buttons, the padding and its line (Δ-101). */}
            <div
              ref={barRef}
              tabIndex={-1}
              data-testid="table-view-bar"
              className="flex min-h-[calc(var(--touch-target-min)+var(--space-2)+var(--border-width,1px))] shrink-0 items-center gap-2 border-b-[length:var(--border-width,1px)] border-[var(--border)] bg-[var(--card)] px-[var(--cell-padding-x,1rem)] py-1 focus-visible:[outline:2px_solid_transparent] max-md:sticky max-md:top-0 max-md:z-[2]"
            >
              {count ? (
                <>
                  <span className="mr-2 whitespace-nowrap font-semibold">
                    <span className={num}>{formatCount(count)}</span> selected
                  </span>
                  {/* Bulk actions are peers in a bar. Pickers that apply at once (W2-18): the choice is the
                      commit, and a refusal puts the rows back. */}
                  <Picker
                    label={`Move ${jobsWord(count)} to`}
                    trigger="chip"
                    items={STATUS_OPTIONS}
                    value={bulkStatus.value}
                    mixed={bulkStatus.mixed}
                    onValueChange={(next) => (next ? applyBulk({ status: next as StatusKey }) : undefined)}
                    renderValue={() => 'Move'}
                    className="shrink-0"
                    data-testid="bulk-move"
                  />
                  <Picker
                    label={`Assign ${jobsWord(count)} to`}
                    trigger="chip"
                    items={STATION_OPTIONS}
                    value={bulkStation.value}
                    mixed={bulkStation.mixed}
                    onValueChange={(next) => (next ? applyBulk({ station: next }) : undefined)}
                    renderValue={() => 'Assign'}
                    className="shrink-0 max-md:hidden"
                    data-testid="bulk-assign"
                  />
                  {/* Archive and Delete, the rarer two, behind one more button, so the bar holds at 375.
                      Under 768px the bar shows one action (D-87): Assign moves in here, first. */}
                  <Menu>
                    <MenuTrigger render={<Button variant="ghost" size="icon" aria-label={`More actions for ${jobsWord(count)}`} data-testid="bulk-more" />}>
                      <Ellipsis className="size-4" aria-hidden="true" />
                    </MenuTrigger>
                    <MenuContent aria-label={`More actions for ${jobsWord(count)}`}>
                      {phone ? (
                        <>
                          <MenuSub>
                            <MenuSubTrigger icon={<UserRound />}>Assign {jobsWord(count)} to</MenuSubTrigger>
                            <MenuSubContent aria-label="Stations">
                              {STATIONS.map((station) => (
                                <MenuItem key={station} disabled={bulkStation.value === station} onClick={() => void applyBulk({ station })}>
                                  {station}
                                </MenuItem>
                              ))}
                            </MenuSubContent>
                          </MenuSub>
                          <MenuSeparator />
                        </>
                      ) : null}
                      <MenuItem icon={<Archive />} onClick={() => archive(new Set(selected))}>
                        Archive {jobsWord(count)}
                      </MenuItem>
                      <MenuSeparator />
                      <MenuItem
                        variant="destructive"
                        icon={<Trash2 />}
                        onClick={() => {
                          returnTo.current = null;
                          setDeleting([...selected]);
                        }}
                      >
                        Delete {jobsWord(count)}
                      </MenuItem>
                    </MenuContent>
                  </Menu>
                  {/* Named as the queue's bulk bar names its close: the filter bar has a "Clear" of its own. */}
                  <Button variant="ghost" size="compact" aria-label="Clear selection" onClick={() => selection.clear()}>
                    Clear
                  </Button>
                </>
              ) : (
                <p className="flex min-w-0 flex-wrap items-baseline gap-x-4 text-[var(--muted-foreground)]">
                  <span>
                    <span className={`text-[var(--foreground)] ${num}`}>{formatCount(visible.length)}</span> jobs
                  </span>
                  <span>
                    <span className={`text-[var(--foreground)] ${num}`}>{formatCount(pieces)}</span> pieces
                  </span>
                  <span className={`font-semibold text-[var(--foreground)] ${num}`}>{formatMoney(value)}</span>
                </p>
              )}
              {/* The bar's right end: the sort. A change's result is its toast (W2-24). */}
              <div className="ml-auto flex min-w-0 items-center gap-4">
                {count ? null : (
                  <p className="min-w-0 truncate text-[var(--muted-foreground)] max-lg:hidden">
                    {grouped ? `Grouped by ${groupBy}, sorted` : 'Sorted'} by {SORT_NAMES[sortKey] ?? sortKey}, {sortOrderWords(sortKey, sortedDesc)}
                  </p>
                )}
              </div>
            </div>

            {/* The table's rows follow the person's density on <html> (D-70), else this pane's default. */}
            <DataTable
              ref={tableRef}
              className="md:min-h-0 md:flex-1"
              data={visible}
              columns={columns}
              columnVisibility={columnVisibility}
              getRowId={(job) => job.code}
              rowLabel={(job) => job.code}
              scrollLabel="Production jobs"
              sorting={sorting}
              onSortingChange={setSorting}
              grouping={grouped ? groupBy : null}
              folded={folded}
              onFoldedChange={setFolded}
              selection={selection}
              rowTitle="code"
              rowHref={(job) => recordHref(job.code)}
              linkAs={Link}
              rowActions={rowActions}
              rowActionsLabel={(job) => `Actions for ${nameFor(job)}`}
              contextMenuProps={{ 'data-testid': 'row-menu' } as Partial<ContextMenuContentProps>}
              rowProps={() => ({ 'data-job': '' })}
              empty={{
                cause: 'no-results',
                title: 'No jobs match',
                description: needle ? `Nothing in production matches "${query.trim()}".` : 'No job in production matches this view and its filters.',
                onClear: () => views.update((state) => ({ ...state, q: '', filters: [] })),
              }}
              mobile={phoneRow}
              mobilePage={phonePage}
              onMobilePageChange={setPhonePage}
              words={{ selectAll: 'Select all shown jobs', clear: 'Clear filters', rowNoun: (n) => (n === 1 ? 'job' : 'jobs') }}
              lang="en"
            />
          </AppShellPane>
        </AppShellPanes>
      </AppShell>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => (open ? undefined : setDeleting(null))}
        title={deleteTitle}
        description="The jobs, their lines and their files do not come back. Archive keeps them instead."
        onConfirm={() => (deleting ? remove(deleting) : undefined)}
        finalFocus={() =>
          (returnTo.current ? tableRef.current?.querySelector<HTMLElement>(`button[aria-label="Select ${returnTo.current}"]`) : null) ??
          document.querySelector<HTMLElement>('[data-testid="bulk-more"]') ??
          barRef.current
        }
      />

      {/* Announces the selection; a change's result is the toast's (W2-24). Rendered after the
          stack, never inside a gap (D-51). */}
      <p className="sr-only" role="status" data-testid="table-status">
        {count ? `${formatCount(count)} selected` : null}
      </p>
    </div>
  );
}
