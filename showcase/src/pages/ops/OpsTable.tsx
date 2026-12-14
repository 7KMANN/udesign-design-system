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
import { Archive, ArrowRightLeft, ChevronDown, Ellipsis, Link2, Menu as MenuIcon, SlidersHorizontal, Trash2, UserRound } from 'lucide-react';

import { AppShell, AppShellPane, AppShellPanes, AppShellSidebar, AppShellToolbar } from '@/components/ui/app-shell';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from '@/components/ui/context-menu';
import { DisplayOptions } from '@/components/ui/display-options';
import { EmptyState } from '@/components/ui/empty-state';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import { Lockup } from '@/components/ui/lockup';
import { Menu, MenuContent, MenuGroup, MenuItem, MenuLabel, MenuSeparator, MenuSub, MenuSubContent, MenuSubTrigger, MenuTrigger } from '@/components/ui/menu';
import { NavItem } from '@/components/ui/nav-item';
import { Picker, type PickerOption } from '@/components/ui/picker';
import { ResponsiveCollection } from '@/components/ui/responsive-collection';
import { ViewTabs } from '@/components/ui/saved-views';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { StatusBadge } from '@/components/ui/status-badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from '@/components/ui/toaster';
import { useViewState } from '@/components/ui/use-view-state';
import {
  formatCount,
  formatDue,
  formatMoney,
  isLate,
  JOBS,
  type Job,
  METHODS,
  STATIONS,
  STATUSES,
  type StatusKey,
  totalOf,
} from './table-data';
import { matchesTableFilters, TABLE_BUILT_IN, TABLE_COLUMNS, TABLE_FIELDS, TABLE_GROUPS, TABLE_SORT, TABLE_SORTS, type TableColumn, tableViewStore } from './table-views';

type GroupBy = 'status' | 'method' | 'none';
type SortKey = 'code' | 'client' | 'qty' | 'total' | 'due';
type Sort = { key: SortKey; dir: 'asc' | 'desc' };
type Change = { status: StatusKey } | { station: string };
type Group = { key: string; label: string; status?: (typeof STATUSES)[number]; jobs: Job[] };

const SORT_NAMES: Record<SortKey, string> = { code: 'code', client: 'client', qty: 'quantity', total: 'total', due: 'due date' };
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


// The table: Table draws the row lines (--row-divider, D-70) and the sticky header
// (stickyHeader, its divider an inset shadow). Separate borders here only so the two
// columns that stay put below keep their cells' lines as the rest scrolls under them.
// The checkbox column sizes its target from the row, on a fine pointer only.
// Where the table is wider than its pane (md to xl), the checkbox and the code stay
// put while the rest scrolls under them: rows are opaque and those two cells take the
// row's own background, so hover and selection still read across them. That sticky
// first column is the page's own; the registry's comes in wave 3. The page's opaque fill skips a
// selected row, so TableRow's selected fill shows (Δ-95).
const tableClass = [
  'border-separate border-spacing-0',
  '[--check-size:var(--touch-target-min)] md:[@media(pointer:fine)]:[--check-size:min(var(--touch-target-min),var(--row-height,var(--touch-target-min)))]',
  '[--check-col:calc(max(0px,var(--cell-padding-x,1rem)_-_(var(--check-size)_-_1.25rem)_/_2)_+_var(--check-size))]',
  '[&_tr[data-job]:not([data-state=selected])]:bg-[var(--card)] [&_tr[data-job]>td:nth-child(-n+2)]:sticky [&_tr[data-job]>td:nth-child(-n+2)]:z-[1] [&_tr[data-job]>td:nth-child(-n+2)]:[background-color:inherit]',
  '[&_tr[data-job]>td:first-child]:left-0 [&_tr[data-job]>td:nth-child(2)]:left-[var(--check-col)]',
  '[&_thead_th:nth-child(-n+2)]:z-[2] [&_thead_th:first-child]:left-0 [&_thead_th:nth-child(2)]:left-[var(--check-col)]',
  // Once the rest has scrolled under them, a line marks the edge of the columns that stay.
  '[&_tr[data-job]>td:nth-child(2)]:[border-right:var(--border-width,1px)_solid_transparent] [&_thead_th:nth-child(2)]:[border-right:var(--border-width,1px)_solid_transparent]',
  '[&[data-scrolled]_tr[data-job]>td:nth-child(2)]:[border-right-color:var(--border)] [&[data-scrolled]_thead_th:nth-child(2)]:[border-right-color:var(--border)]',
].join(' ');
// The checkbox's visible box (1.25rem) lines up with the cell padding of the other columns.
const checkCell =
  'w-px py-0 [padding-left:max(0px,calc(var(--cell-padding-x,1rem)_-_(var(--check-size)_-_1.25rem)_/_2))] [padding-right:0]';
const checkSize = 'size-[var(--check-size)]';
// The region the table scrolls in, from md: the pane holds still, the rows move.
const regionFit = 'md:h-full md:[&>div:last-child]:h-full md:[&_[role=region]]:h-full md:[&_[role=region]]:overflow-auto';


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
        <NavItem key={s.name} asChild current={s.name === current} count={s.count}>
          <Link
            href={`#${s.name.toLowerCase()}`}
            onClick={(event) => {
              event.preventDefault();
              onNavigate(s.name);
            }}
          >
            {s.name}
          </Link>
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

// A header that sorts: TableHead's own ghost button, its arrow and aria-sort on the th (W1-18).
function SortHead({ label, sortKey, sort, onSort, numeric = false }: { label: string; sortKey: SortKey; sort: Sort; onSort: (k: SortKey) => void; numeric?: boolean }) {
  const order = sort.key !== sortKey ? 'none' : sort.dir === 'asc' ? 'ascending' : 'descending';
  return (
    <TableHead numeric={numeric} sort={order} onSort={() => onSort(sortKey)} className="whitespace-nowrap">
      {label}
    </TableHead>
  );
}

function GroupToggle({ group, open, controls, onToggle }: { group: Group; open: boolean; controls: string; onToggle: () => void }) {
  return (
    <Button
      variant="ghost"
      size="compact"
      aria-expanded={open}
      aria-controls={controls}
      onClick={onToggle}
      className="-mx-2 px-[var(--space-2)] font-semibold"
    >
      <ChevronDown
        aria-hidden="true"
        className={`size-4 transition-transform duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-standard)] ${open ? '' : '-rotate-90'}`}
      />
      {group.status ? <StatusChip status={group.status.key} /> : <span>{group.label}</span>}
      <span className={`font-normal text-[var(--muted-foreground)] ${num}`}>
        {group.jobs.length}
        <span className="sr-only"> {group.jobs.length === 1 ? 'job' : 'jobs'}</span>
      </span>
    </Button>
  );
}

export function OpsTable() {
  const [jobs, setJobs] = React.useState<Job[]>(JOBS);
  // The jobs as they are now, for a change that waits before it lands (its undo restores what was).
  const jobsRef = React.useRef(jobs);
  jobsRef.current = jobs;
  // The rows a delete is asking about (W2-24): a ConfirmDialog, never an undo (D-81).
  const [deleting, setDeleting] = React.useState<string[] | null>(null);
  // Where the confirm closes onto: the row's checkbox it came from, or the bar.
  const returnTo = React.useRef<string | null>(null);
  const [query, setQuery] = React.useState('');
  // Saved views (W3-29, D-91): the group, the sort, the visible columns and the filters live in the
  // address, the views in this browser's storage. Display writes them (ViewControls went).
  const views = useViewState({ store: tableViewStore, builtIn: TABLE_BUILT_IN, fields: TABLE_FIELDS, defaults: { sort: TABLE_SORT }, lang: 'en' });
  const groupBy: GroupBy = views.state.group === 'status' || views.state.group === 'method' ? views.state.group : 'none';
  const sortState = views.state.sort ?? TABLE_SORT;
  const sort: Sort = { key: sortState.id as SortKey, dir: sortState.desc ? 'desc' : 'asc' };
  // A column shows unless the view lists the ones it shows and leaves it out.
  const shows = (column: TableColumn) => !views.state.columns || views.state.columns.includes(column);
  const [selected, setSelected] = React.useState<Set<string>>(() => new Set());
  const [collapsed, setCollapsed] = React.useState<Set<string>>(() => new Set());
  const [section, setSection] = React.useState('Production');
  const [navOpen, setNavOpen] = React.useState(false);
  // The row a context menu was opened on: the ticked rows when it is one of them, else that row (W2-18).
  const [menuRow, setMenuRow] = React.useState<string | null>(null);
  const tableRef = React.useRef<HTMLTableElement>(null);
  const [scrolledX, setScrolledX] = React.useState(false);
  const barRef = React.useRef<HTMLDivElement>(null);
  const idBase = React.useId();

  const needle = query.trim().toLowerCase();
  const inView = jobs.filter((j) => matchesTableFilters(j, views.state.filters));
  const visible = needle
    ? inView.filter((j) => [j.code, j.client, j.garment, j.method, statusOf(j.status).label].some((v) => v.toLowerCase().includes(needle)))
    : inView;

  const sorted = [...visible].sort((a, b) => {
    const av = sort.key === 'total' ? totalOf(a) : a[sort.key];
    const bv = sort.key === 'total' ? totalOf(b) : b[sort.key];
    const order = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv), 'fr-CA');
    return (sort.dir === 'asc' ? order : -order) || a.code.localeCompare(b.code);
  });

  const groups: Group[] =
    groupBy === 'status'
      ? STATUSES.map((s) => ({ key: s.key, label: s.label, status: s, jobs: sorted.filter((j) => j.status === s.key) })).filter((g) => g.jobs.length)
      : groupBy === 'method'
        ? METHODS.map((m) => ({ key: m, label: m, jobs: sorted.filter((j) => j.method === m) })).filter((g) => g.jobs.length)
        : [{ key: 'all', label: 'All jobs', jobs: sorted }];
  const grouped = groupBy !== 'none';
  const hasRows = visible.length > 0;

  // The table scrolls in the region the registry Table wraps it in; watch it to mark the sticky edge.
  React.useEffect(() => {
    const region = tableRef.current?.parentElement;
    if (!region) return;
    const onScroll = () => setScrolledX(region.scrollLeft > 0);
    region.addEventListener('scroll', onScroll, { passive: true });
    return () => region.removeEventListener('scroll', onScroll);
  }, [hasRows]);

  const pieces = visible.reduce((sum, j) => sum + j.qty, 0);
  const value = visible.reduce((sum, j) => sum + totalOf(j), 0);
  const allShown = visible.length > 0 && visible.every((j) => selected.has(j.code));
  const count = selected.size;
  const jobsWord = (n: number) => `${formatCount(n)} ${n === 1 ? 'job' : 'jobs'}`;

  const toggle = (jobCode: string, on: boolean) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (on) next.add(jobCode);
      else next.delete(jobCode);
      return next;
    });
  const toggleAll = (on: boolean) => setSelected(on ? new Set(visible.map((j) => j.code)) : new Set());
  const toggleGroup = (key: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  const onSort = (key: SortKey) =>
    views.update({ sort: sort.key === key ? { id: key, desc: sort.dir === 'asc' } : { id: key, desc: key === 'qty' || key === 'total' } });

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
    // The toast says it, so the bar no longer does (slice 3).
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
    setSelected((prev) => new Set([...prev].filter((c) => !codes.has(c))));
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
    setSelected((prev) => new Set([...prev].filter((c) => !gone.has(c))));
    const what = codes.length === 1 ? codes[0] : jobsWord(codes.length);
    toast(`Deleted ${what}`);
    window.setTimeout(() => barRef.current?.focus(), 0);
  };
  // The bulk bar's Pickers act on the ticked rows, then clear them; the focus goes to the bar, and the
  // toast says what changed.
  const applyBulk = async (change: Change) => {
    await apply(new Set(selected), change);
    setSelected(new Set());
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
  const menuCodes: ReadonlySet<string> = menuRow && selected.has(menuRow) ? selected : new Set(menuRow ? [menuRow] : []);
  const menuJob = menuRow ? jobs.find((j) => j.code === menuRow) : undefined;
  const menuName = menuCodes.size > 1 ? jobsWord(menuCodes.size) : (menuJob?.code ?? '');
  // On a ticked row the menu is the bulk bar's twin: it acts on every ticked row, then clears them.
  const menuApply = (change: Change) => void (menuRow && selected.has(menuRow) ? applyBulk(change) : apply(new Set(menuCodes), change));
  const deleteTitle = deleting ? (deleting.length === 1 ? `Delete ${deleting[0]}` : `Delete ${jobsWord(deleting.length)}`) : 'Delete';

  // The group heading row spans the columns before Total, so the group's sum reads down the Total
  // column; the columns after it take the rest. Hidden columns leave the spans (W3-29).
  const showMethod = groupBy !== 'method' && shows('method');
  const showStatus = groupBy !== 'status' && shows('status');
  const beforeTotal = 2 + [shows('client'), shows('garment'), showMethod, shows('qty'), shows('unit')].filter(Boolean).length;
  const afterTotal = [shows('due'), shows('station'), showStatus].filter(Boolean).length;
  const display = (inline: boolean) => (
    <DisplayOptions inline={inline} views={views} groupBy={TABLE_GROUPS} sortBy={TABLE_SORTS} columns={[...TABLE_COLUMNS]} lang="en" className={inline ? undefined : 'max-md:hidden'} />
  );

  // One context menu for the table (W2-18): right click, Shift+F10, the menu key or a long press on a
  // row opens it at the row, and it acts on the ticked rows when the row is one of them.
  const rowMenu = (
    <ContextMenuContent
      aria-label={`Actions for ${menuName}`}
      data-testid="row-menu"
      // Closing puts the focus on the row's checkbox, its one control (AGENTS.md rule 2).
      finalFocus={() => tableRef.current?.querySelector<HTMLElement>(`button[aria-label="Select ${menuRow ?? ''}"]`) ?? true}
    >
      <MenuGroup>
        <MenuLabel>{menuName}</MenuLabel>
        <MenuSub>
          <MenuSubTrigger icon={<ArrowRightLeft />}>{menuCodes.size > 1 ? `Move ${jobsWord(menuCodes.size)} to` : 'Move to'}</MenuSubTrigger>
          <MenuSubContent aria-label="Statuses">
            {STATUSES.map((s) => (
              <MenuItem key={s.key} onClick={() => menuApply({ status: s.key })}>
                {s.label}
              </MenuItem>
            ))}
          </MenuSubContent>
        </MenuSub>
        <MenuSub>
          <MenuSubTrigger icon={<UserRound />}>{menuCodes.size > 1 ? `Assign ${jobsWord(menuCodes.size)} to` : 'Assign to'}</MenuSubTrigger>
          <MenuSubContent aria-label="Stations">
            {STATIONS.map((station) => (
              <MenuItem key={station} onClick={() => menuApply({ station })}>
                {station}
              </MenuItem>
            ))}
          </MenuSubContent>
        </MenuSub>
      </MenuGroup>
      {menuCodes.size === 1 ? (
        <>
          <MenuSeparator />
          <MenuItem
            icon={<Link2 />}
            onClick={() => {
              void navigator.clipboard?.writeText(`${window.location.origin}/jobs/${menuJob?.code ?? ''}`).catch(() => undefined);
              toast.success('Link copied', { description: menuJob?.code });
            }}
          >
            Copy link
          </MenuItem>
        </>
      ) : null}
      {/* W2-24: Archive applies with its undo; Delete, last after a separator, confirms first. */}
      <MenuSeparator />
      <MenuItem icon={<Archive />} onClick={() => archive(new Set(menuCodes))}>
        {menuCodes.size > 1 ? `Archive ${jobsWord(menuCodes.size)}` : 'Archive'}
      </MenuItem>
      <MenuSeparator />
      <MenuItem
        variant="destructive"
        icon={<Trash2 />}
        onClick={() => {
          returnTo.current = menuRow;
          setDeleting([...menuCodes]);
        }}
      >
        {menuCodes.size > 1 ? `Delete ${jobsWord(menuCodes.size)}` : 'Delete'}
      </MenuItem>
    </ContextMenuContent>
  );

  const table = (
    <Table ref={tableRef} scrollLabel="Production jobs" stickyHeader className={tableClass} data-scrolled={scrolledX || undefined}>
      <TableHeader>
        <TableRow>
          <TableHead className={checkCell}>
            <Checkbox className={checkSize} checked={allShown} onCheckedChange={(on) => toggleAll(on === true)} aria-label="Select all shown jobs" />
          </TableHead>
          <SortHead label="Code" sortKey="code" sort={sort} onSort={onSort} />
          {shows('client') ? <SortHead label="Client" sortKey="client" sort={sort} onSort={onSort} /> : null}
          {shows('garment') ? <TableHead>Garment</TableHead> : null}
          {showMethod ? <TableHead>Method</TableHead> : null}
          {shows('qty') ? <SortHead label="Qty" sortKey="qty" sort={sort} onSort={onSort} numeric /> : null}
          {shows('unit') ? <TableHead numeric className="whitespace-nowrap">Unit price</TableHead> : null}
          {shows('total') ? <SortHead label="Total" sortKey="total" sort={sort} onSort={onSort} numeric /> : null}
          {shows('due') ? <SortHead label="Due" sortKey="due" sort={sort} onSort={onSort} /> : null}
          {shows('station') ? <TableHead>Station</TableHead> : null}
          {/* The field the rows are grouped by is in each group's header, so its column steps aside. */}
          {showStatus ? <TableHead>Status</TableHead> : null}
        </TableRow>
      </TableHeader>
      {groups.map((group) => {
        const open = !collapsed.has(group.key);
        const bodyId = `${idBase}-t-${group.key}`;
        return (
          <TableBody key={group.key} id={bodyId}>
            {grouped ? (
              // A group heading is a body row at the row's height, never hovered (W1-18). Its toggle
              // sits on the muted fill, so it reads the canvas ladder, as a tab in TabsList does (Δ-96).
              <TableRow data-row="group" className="[--interactive-hover:var(--canvas-hover)] [--interactive-pressed:var(--canvas-pressed)]">
                <TableHead scope="rowgroup" colSpan={shows('total') ? beforeTotal : beforeTotal + afterTotal} className="bg-[var(--muted)] py-0">
                  {/* The label stays in view when the table scrolls sideways. */}
                  <span className="sticky left-[var(--cell-padding-x,1rem)] inline-flex">
                    <GroupToggle group={group} open={open} controls={bodyId} onToggle={() => toggleGroup(group.key)} />
                  </span>
                </TableHead>
                {/* The group's sum sits in the Total column, so it reads down with the rows. */}
                {shows('total') ? (
                  <TableCell numeric className="whitespace-nowrap bg-[var(--muted)] font-semibold">
                    <span className="sr-only">Total </span>
                    {formatMoney(group.jobs.reduce((sum, j) => sum + totalOf(j), 0))}
                  </TableCell>
                ) : null}
                {shows('total') && afterTotal ? <TableCell colSpan={afterTotal} className="bg-[var(--muted)]" /> : null}
              </TableRow>
            ) : null}
            {open
              ? group.jobs.map((job) => {
                  const isSelected = selected.has(job.code);
                  return (
                    // A row has no press state; its one control is the checkbox (AGENTS.md rule 2).
                    <TableRow key={job.code} data-job="" data-state={isSelected ? 'selected' : undefined}>
                      <TableCell className={checkCell}>
                        <Checkbox className={checkSize} checked={isSelected} onCheckedChange={(on) => toggle(job.code, on === true)} aria-label={`Select ${job.code}`} />
                      </TableCell>
                      <TableCell className={`whitespace-nowrap ${code}`}>{job.code}</TableCell>
                      {shows('client') ? <TableCell className="whitespace-nowrap font-medium">{job.client}</TableCell> : null}
                      {shows('garment') ? <TableCell className="whitespace-nowrap">{job.garment}</TableCell> : null}
                      {showMethod ? <TableCell className="whitespace-nowrap">{job.method}</TableCell> : null}
                      {shows('qty') ? <TableCell numeric>{formatCount(job.qty)}</TableCell> : null}
                      {shows('unit') ? <TableCell numeric>{formatMoney(job.unit)}</TableCell> : null}
                      {shows('total') ? <TableCell numeric className="font-medium">{formatMoney(totalOf(job))}</TableCell> : null}
                      {shows('due') ? (
                        <TableCell>
                          <Due job={job} />
                        </TableCell>
                      ) : null}
                      {/* The station and the status change in place: a press on the chip opens its Picker,
                          never the row (Q2). No block padding: the chip is a control's height. */}
                      {shows('station') ? (
                      <TableCell className="py-0">
                        <Picker
                          label={`Station of ${job.code}`}
                          trigger="chip"
                          items={STATION_OPTIONS}
                          value={job.station ?? null}
                          onValueChange={(next) => (next ? apply(new Set([job.code]), { station: next }) : undefined)}
                          words={{ placeholder: 'None' }}
                          className={cellPicker}
                          data-testid={`station-${job.code}`}
                        />
                      </TableCell>
                      ) : null}
                      {!showStatus ? null : (
                        <TableCell className="py-0">
                          <Picker
                            label={`Status of ${job.code}`}
                            trigger="chip"
                            items={STATUS_OPTIONS}
                            value={job.status}
                            onValueChange={(next) => (next ? apply(new Set([job.code]), { status: next as StatusKey }) : undefined)}
                            renderValue={(chosen) => (chosen[0] ? <StatusChip status={chosen[0].value as StatusKey} /> : null)}
                            className={cellPicker}
                            data-testid={`status-${job.code}`}
                          />
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })
              : null}
          </TableBody>
        );
      })}
    </Table>
  );

  // Below md: the same jobs as cards, grouped the same way.
  const cards = (
    <div className="grid gap-6 p-[var(--surface-padding,1rem)]">
      {groups.map((group) => {
        const open = !collapsed.has(group.key);
        const listId = `${idBase}-c-${group.key}`;
        return (
          <section key={group.key} aria-label={group.label} className="grid gap-2">
            {grouped ? (
              <div className="flex min-h-[var(--touch-target-min)] items-center justify-between gap-2 px-2">
                <GroupToggle group={group} open={open} controls={listId} onToggle={() => toggleGroup(group.key)} />
                <span className={`font-semibold ${num}`}>
                  <span className="sr-only">Total </span>
                  {formatMoney(group.jobs.reduce((sum, j) => sum + totalOf(j), 0))}
                </span>
              </div>
            ) : null}
            <ul id={listId} className="grid gap-2">
              {open
                ? group.jobs.map((job) => {
                    const isSelected = selected.has(job.code);
                    return (
                      <li key={job.code}>
                        <Card
                          className={`grid gap-2 p-[var(--surface-padding,1rem)] ${isSelected ? 'bg-[var(--interactive-selected)] border-[var(--interactive-selected-border)]' : ''}`}
                        >
                          <div className="flex items-start gap-2">
                            {/* The 44px target overhangs the padding so the visible box sits on the card's text edge. */}
                            <Checkbox className="-my-3 -ml-3" checked={isSelected} onCheckedChange={(on) => toggle(job.code, on === true)} aria-label={`Select ${job.code}`} />
                            <div className="grid min-w-0 flex-1 gap-1">
                              <div className="flex items-start justify-between gap-2">
                                <span className={`text-[var(--muted-foreground)] ${code}`}>{job.code}</span>
                                {groupBy === 'status' ? null : <StatusChip status={job.status} />}
                              </div>
                              <p className="font-semibold">{job.client}</p>
                              <p className="text-[var(--muted-foreground)]">
                                {job.garment}
                                {groupBy === 'method' ? null : <>, {job.method}</>}
                                {job.station ? <>, {job.station}</> : null}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-baseline justify-between gap-2 border-t border-[var(--border)] pt-2">
                            <span className="text-[var(--muted-foreground)]">
                              <span className={num}>
                                {formatCount(job.qty)} × {formatMoney(job.unit)}
                              </span>
                              , due <Due job={job} />
                            </span>
                            <span className={`font-semibold ${num}`}>{formatMoney(totalOf(job))}</span>
                          </div>
                        </Card>
                      </li>
                    );
                  })
                : null}
            </ul>
          </section>
        );
      })}
    </div>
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
            <SheetTrigger asChild>
              <IconButton variant="ghost" className="md:hidden" icon={<MenuIcon className="size-5" aria-hidden="true" />} label="Menu" />
            </SheetTrigger>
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
          <Input
            type="search"
            aria-label="Search jobs"
            placeholder="Search jobs"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            // The browser's own clear mark is drawn in its colours, not ours; Escape still clears the field.
            className="max-md:order-last md:w-56 [&::-webkit-search-cancel-button]:appearance-none"
          />
        </AppShellToolbar>

        <AppShellPanes>
          {/* A named dense screen: compact by default, the person's Appearance choice wins (Δ-106). */}
          <AppShellPane aria-label="Jobs" data-density-default="compact" className="md:flex md:flex-col md:bg-[var(--card)] md:overflow-hidden">
            {/* The view bar (W3-29, D-91): the saved views as link tabs, then Display (Shift+V). Under
                768px Display is a sheet with the same section. */}
            <div className="flex min-h-11 shrink-0 items-center gap-2 border-b border-[var(--border)] bg-[var(--card)] px-[var(--cell-padding-x,1rem)]">
              <ViewTabs views={views} lang="en" className="min-w-0 flex-1" />
              {display(false)}
              <Sheet>
                <SheetTrigger asChild>
                  {/* A toolbar is a group of peers: ghost. */}
                  <Button variant="ghost" className="shrink-0 md:hidden" data-testid="display-sheet">
                    <SlidersHorizontal className="size-4" aria-hidden="true" />
                    Display
                  </Button>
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
            {/* The view bar keeps one height in both states, so selecting rows never moves the table:
                its min-height is border-box, so it counts the buttons, the padding and its line (Δ-101). */}
            <div
              ref={barRef}
              tabIndex={-1}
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
                    className="shrink-0"
                    data-testid="bulk-assign"
                  />
                  {/* Archive and Delete, the rarer two, behind one more button, so the bar holds at 375. */}
                  <Menu>
                    <MenuTrigger render={<Button variant="ghost" size="icon" aria-label={`More actions for ${jobsWord(count)}`} data-testid="bulk-more" />}>
                      <Ellipsis className="size-4" aria-hidden="true" />
                    </MenuTrigger>
                    <MenuContent aria-label={`More actions for ${jobsWord(count)}`}>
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
                  <Button variant="ghost" size="compact" onClick={() => setSelected(new Set())}>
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
                    {grouped ? `Grouped by ${groupBy}, sorted` : 'Sorted'} by {SORT_NAMES[sort.key] ?? sort.key}, {sort.dir === 'asc' ? 'lowest first' : 'highest first'}
                  </p>
                )}
              </div>
            </div>

            {/* The table's rows follow the person's density on <html> (D-70), else this pane's default. */}
            <div className="md:min-h-0 md:flex-1">
              {visible.length ? (
                <ResponsiveCollection
                  className={regionFit}
                  desktop={
                    <ContextMenu>
                      {/* display: contents, so the table keeps its region; the events still bubble here. */}
                      <ContextMenuTrigger
                        className="contents"
                        onContextMenu={(event) => {
                          const row = (event.target as HTMLElement).closest('tr[data-job]');
                          const jobCode = row?.querySelector('td:nth-child(2)')?.textContent ?? null;
                          if (!jobCode) {
                            // A heading or a group row: no menu of ours, the browser's own stays.
                            (event as unknown as { preventBaseUIHandler?: () => void }).preventBaseUIHandler?.();
                            return;
                          }
                          setMenuRow(jobCode);
                        }}
                        // A long press opens on Base UI's own timer and sends no contextmenu (iOS
                        // sends none at all), so the row is read on the touch too, never left at
                        // the last right-clicked row.
                        onTouchStart={(event) => {
                          const row = (event.target as HTMLElement).closest('tr[data-job]');
                          const jobCode = row?.querySelector('td:nth-child(2)')?.textContent ?? null;
                          if (!jobCode) {
                            setMenuRow(null);
                            (event as unknown as { preventBaseUIHandler?: () => void }).preventBaseUIHandler?.();
                            return;
                          }
                          setMenuRow(jobCode);
                        }}
                      >
                        {table}
                      </ContextMenuTrigger>
                      {rowMenu}
                    </ContextMenu>
                  }
                  mobile={cards}
                />
              ) : (
                <div className="p-[var(--surface-padding,1rem)]">
                  <EmptyState
                    title={query.trim() ? 'No jobs match your search' : 'No jobs in this view'}
                    description={query.trim() ? `Nothing in production matches "${query.trim()}".` : 'No job matches what this view shows.'}
                    action={
                      // Outline, not secondary: a secondary fill disappears on the sunken empty state.
                      <Button variant="outline" onClick={() => setQuery('')}>
                        Clear search
                      </Button>
                    }
                  />
                </div>
              )}
            </div>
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
