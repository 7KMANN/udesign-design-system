// Proposal page (ECH-527), "Table and density": the shop's production table, as
// GitHub Projects or Attio lay one out. Built only from registry components and
// semantic tokens, and every size it sets reads a token hook, so a proposal
// stylesheet loaded after dist/tokens.css restyles it without touching this file.
// The density control sets data-density on the table region; today's tokens define
// no density, so the attribute changes nothing until a proposal does. Three hooks let a
// proposal stage the open density question (proposals/a-opt-density-*): the region is
// marked data-big-table, the three-way control data-density-control, and a per-person
// Compact switch (data-density-switch) waits hidden in the view bar until one shows it.
import * as React from 'react';
import { ArrowDown, ArrowUp, Check, ChevronDown, Menu, SlidersHorizontal } from 'lucide-react';

import { AppShell, AppShellPane, AppShellPanes, AppShellSidebar, AppShellToolbar } from '@/components/ui/app-shell';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ChoiceGroup } from '@/components/ui/choice-group';
import { EmptyState } from '@/components/ui/empty-state';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import { Lockup } from '@/components/ui/lockup';
import { NativeSelect } from '@/components/ui/native-select';
import { ResponsiveCollection } from '@/components/ui/responsive-collection';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { StatusBadge } from '@/components/ui/status-badge';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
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

type GroupBy = 'status' | 'method' | 'none';
type Density = 'compact' | 'default' | 'comfortable';
type SortKey = 'code' | 'client' | 'qty' | 'total' | 'due';
type Sort = { key: SortKey; dir: 'asc' | 'desc' };
type Bulk = 'move' | 'assign';
type Group = { key: string; label: string; status?: (typeof STATUSES)[number]; jobs: Job[] };

const DENSITIES = [
  { value: 'compact', label: 'Compact' },
  { value: 'default', label: 'Default' },
  { value: 'comfortable', label: 'Comfortable' },
];
const SORT_NAMES: Record<SortKey, string> = { code: 'code', client: 'client', qty: 'quantity', total: 'total', due: 'due date' };
const statusOf = (key: StatusKey) => STATUSES.find((s) => s.key === key) ?? STATUSES[0];
const PENDING_MS = 600;
const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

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
const shellFit = '[min-height:100%] md:[height:100%] [font-family:var(--font-body)] [font-size:var(--text-body)]';

// Nav items read their own hooks: height and radius. Touch keeps the 44px floor; a
// fine pointer from md may go shorter, as compact controls do (D-33).
const navItem =
  'w-full justify-between [height:var(--nav-item-height,var(--control-height))] md:[@media(pointer:fine)]:[min-height:0] aria-[current=page]:bg-[var(--sidebar-accent)] aria-[current=page]:font-semibold';

// The table: separate borders so the sticky header keeps its line while the body
// scrolls under it, one line per row in the border role at the published width.
// The checkbox column sizes its target from the row, on a fine pointer only.
// Where the table is wider than its pane (md to xl), the checkbox and the code stay
// put while the rest scrolls under them: rows are opaque and those two cells take the
// row's own background, so hover and selection still read across them.
const tableClass = [
  'border-separate border-spacing-0',
  '[&_td]:border-[var(--border)] [&_th]:border-[var(--border)]',
  '[&_td]:[border-bottom-width:var(--border-width,1px)] [&_th]:[border-bottom-width:var(--border-width,1px)]',
  '[&_thead_th]:sticky [&_thead_th]:top-0 [&_thead_th]:z-[1] [&_thead_th]:bg-[var(--card)]',
  '[--check-size:var(--touch-target-min)] md:[@media(pointer:fine)]:[--check-size:min(var(--touch-target-min),var(--row-height,var(--touch-target-min)))]',
  '[--check-col:calc(max(0px,var(--cell-padding-x,1rem)_-_(var(--check-size)_-_1.25rem)_/_2)_+_var(--check-size))]',
  '[&_tr[data-job]]:bg-[var(--card)] [&_tr[data-job]>td:nth-child(-n+2)]:sticky [&_tr[data-job]>td:nth-child(-n+2)]:z-[1] [&_tr[data-job]>td:nth-child(-n+2)]:[background-color:inherit]',
  '[&_tr[data-job]>td:first-child]:left-0 [&_tr[data-job]>td:nth-child(2)]:left-[var(--check-col)]',
  '[&_thead_th:nth-child(-n+2)]:z-[2] [&_thead_th:first-child]:left-0 [&_thead_th:nth-child(2)]:left-[var(--check-col)]',
  // Once the rest has scrolled under them, a line marks the edge of the columns that stay.
  '[&_tr[data-job]>td:nth-child(2)]:[border-right:var(--border-width,1px)_solid_transparent] [&_thead_th:nth-child(2)]:[border-right:var(--border-width,1px)_solid_transparent]',
  '[&[data-scrolled]_tr[data-job]>td:nth-child(2)]:[border-right-color:var(--border)] [&[data-scrolled]_thead_th:nth-child(2)]:[border-right-color:var(--border)]',
].join(' ');
// The checkbox's visible box (1.25rem) lines up with the cell padding of the other columns.
const checkCell =
  'w-px [padding-block:0] [padding-left:max(0px,calc(var(--cell-padding-x,1rem)_-_(var(--check-size)_-_1.25rem)_/_2))] [padding-right:0]';
const checkSize = '[width:var(--check-size)] [height:var(--check-size)]';
// A header that sorts is a ghost control set flush with its column's text.
const sortButton = '-mx-2 gap-1 [padding-inline:var(--space-2)] [color:var(--muted-foreground)] data-[sorted]:[color:var(--foreground)]';
// The region the table scrolls in, from md: the pane holds still, the rows move.
const regionFit = 'md:h-full md:[&>div:last-child]:h-full md:[&_[role=region]]:h-full md:[&_[role=region]]:overflow-auto';

const dot = <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />;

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
    <nav aria-label="Main" className="flex flex-col gap-1 p-2">
      {SECTIONS.map((s) => (
        // Navigation is chrome: ghost, never the accent. The current page is marked by weight and surface.
        <Button key={s.name} asChild variant="ghost" className={navItem}>
          <Link
            href={`#${s.name.toLowerCase()}`}
            aria-current={s.name === current ? 'page' : undefined}
            onClick={(event) => {
              event.preventDefault();
              onNavigate(s.name);
            }}
          >
            <span>{s.name}</span>
            {s.count ? <span className={`text-[var(--muted-foreground)] ${num}`}>{s.count}</span> : null}
          </Link>
        </Button>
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
  // The word carries the status; the dot and tone only reinforce it (ban 11).
  return (
    <StatusBadge tone={s.tone} icon={dot}>
      {s.label}
    </StatusBadge>
  );
}

function Due({ job }: { job: Job }) {
  return (
    <span className="inline-flex items-baseline gap-2 whitespace-nowrap">
      <span className={num}>{formatDue(job.due)}</span>
      {isLate(job) ? <span className="font-medium text-[var(--tone-danger-foreground)]">Late</span> : null}
    </span>
  );
}

// Group by and density: in the toolbar from xl, in the view sheet below it. One component, two places.
function ViewControls({
  groupBy,
  onGroupBy,
  density,
  onDensity,
  inSheet = false,
}: {
  groupBy: GroupBy;
  onGroupBy: (g: GroupBy) => void;
  density: Density;
  onDensity: (d: Density) => void;
  inSheet?: boolean;
}) {
  const groupId = React.useId();
  const densityId = React.useId();
  const select = (
    <NativeSelect
      id={groupId}
      aria-label={inSheet ? undefined : 'Group by'}
      value={groupBy}
      onChange={(event) => onGroupBy(event.target.value as GroupBy)}
      className={inSheet ? undefined : 'w-44'}
    >
      <option value="status">Group by status</option>
      <option value="method">Group by method</option>
      <option value="none">No grouping</option>
    </NativeSelect>
  );
  const choices = (
    <ChoiceGroup
      data-density-control=""
      aria-label={inSheet ? undefined : 'Row density'}
      aria-labelledby={inSheet ? densityId : undefined}
      choices={DENSITIES}
      value={density}
      onValueChange={(value) => onDensity(value as Density)}
      className={inSheet ? undefined : 'shrink-0 [width:20rem]'}
    />
  );
  if (!inSheet) return <>{select}{choices}</>;
  return (
    <div className="grid gap-6">
      <Field>
        <FieldLabel htmlFor={groupId}>Group rows</FieldLabel>
        {select}
      </Field>
      {/* The density sets the table's rows; a phone shows cards, so it has nothing to set there. */}
      <Field data-density-control="" className="max-md:hidden">
        <span id={densityId} className="text-[length:var(--text-sm,0.875rem)] font-medium leading-none">Row density</span>
        {choices}
      </Field>
    </div>
  );
}

// A per-person switch for this table alone: on, its rows go compact. Hidden by default; the
// density option "44 default, 36 toggle on big tables" shows it on a mouse from md. A real
// table keeps the choice for each person; here it lasts as long as the page.
function DensitySwitch({ density, onDensity }: { density: Density; onDensity: (d: Density) => void }) {
  const id = React.useId();
  return (
    <div data-density-switch="" className="hidden shrink-0 items-center gap-2">
      <Switch
        id={id}
        checked={density === 'compact'}
        onCheckedChange={(on) => onDensity(on ? 'compact' : 'default')}
        aria-describedby={`${id}-note`}
      />
      <label htmlFor={id} className="whitespace-nowrap font-medium text-[var(--foreground)]">
        Compact rows
      </label>
      <span id={`${id}-note`} className="whitespace-nowrap text-[var(--muted-foreground)]">
        for you, on this table
      </span>
    </div>
  );
}

function SortHead({ label, sortKey, sort, onSort, numeric = false }: { label: string; sortKey: SortKey; sort: Sort; onSort: (k: SortKey) => void; numeric?: boolean }) {
  const active = sort.key === sortKey;
  const Arrow = sort.dir === 'asc' ? ArrowUp : ArrowDown;
  const arrow = active ? <Arrow className="size-4" aria-hidden="true" /> : null;
  return (
    <TableHead numeric={numeric} aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined} className="whitespace-nowrap">
      {/* aria-sort tells a screen reader; the eye gets the arrow and the label in the text colour. */}
      <Button variant="ghost" size="compact" data-sorted={active || undefined} className={sortButton} onClick={() => onSort(sortKey)}>
        {numeric ? arrow : null}
        {label}
        {numeric ? null : arrow}
      </Button>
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
      className="-mx-2 [padding-inline:var(--space-2)] font-semibold"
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
  const [query, setQuery] = React.useState('');
  const [groupBy, setGroupBy] = React.useState<GroupBy>('status');
  const [density, setDensity] = React.useState<Density>('default');
  const [sort, setSort] = React.useState<Sort>({ key: 'due', dir: 'asc' });
  const [selected, setSelected] = React.useState<Set<string>>(() => new Set());
  const [collapsed, setCollapsed] = React.useState<Set<string>>(() => new Set());
  const [section, setSection] = React.useState('Production');
  const [navOpen, setNavOpen] = React.useState(false);
  const [bulk, setBulk] = React.useState<Bulk | null>(null);
  const [target, setTarget] = React.useState<string | null>(null);
  const [missing, setMissing] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [result, setResult] = React.useState('');
  const committed = React.useRef(false);
  const tableRef = React.useRef<HTMLTableElement>(null);
  const [scrolledX, setScrolledX] = React.useState(false);
  const barRef = React.useRef<HTMLDivElement>(null);
  const idBase = React.useId();

  const needle = query.trim().toLowerCase();
  const visible = needle
    ? jobs.filter((j) => [j.code, j.client, j.garment, j.method, statusOf(j.status).label].some((v) => v.toLowerCase().includes(needle)))
    : jobs;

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
    setSort((prev) => (prev.key === key ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: key === 'qty' || key === 'total' ? 'desc' : 'asc' }));

  const openBulk = (kind: Bulk) => {
    setTarget(null);
    setMissing(false);
    setBulk(kind);
  };
  const commitBulk = async () => {
    if (!bulk) return;
    if (!target) {
      setMissing(true);
      return;
    }
    setPending(true);
    await wait(PENDING_MS);
    const codes = selected;
    setJobs((prev) =>
      prev.map((j) => (codes.has(j.code) ? (bulk === 'move' ? { ...j, status: target as StatusKey } : { ...j, station: target }) : j)),
    );
    setResult(bulk === 'move' ? `Moved ${jobsWord(count)} to ${statusOf(target as StatusKey).label}.` : `Assigned ${jobsWord(count)} to ${target}.`);
    setSelected(new Set());
    setPending(false);
    committed.current = true;
    setBulk(null);
  };

  const viewControls = (inSheet: boolean) => (
    <ViewControls groupBy={groupBy} onGroupBy={setGroupBy} density={density} onDensity={setDensity} inSheet={inSheet} />
  );

  const table = (
    <Table ref={tableRef} scrollLabel="Production jobs" className={tableClass} data-scrolled={scrolledX || undefined}>
      <TableHeader>
        <TableRow>
          <TableHead className={checkCell}>
            <Checkbox className={checkSize} checked={allShown} onCheckedChange={(on) => toggleAll(on === true)} aria-label="Select all shown jobs" />
          </TableHead>
          <SortHead label="Code" sortKey="code" sort={sort} onSort={onSort} />
          <SortHead label="Client" sortKey="client" sort={sort} onSort={onSort} />
          <TableHead>Garment</TableHead>
          {groupBy === 'method' ? null : <TableHead>Method</TableHead>}
          <SortHead label="Qty" sortKey="qty" sort={sort} onSort={onSort} numeric />
          <TableHead numeric className="whitespace-nowrap">Unit price</TableHead>
          <SortHead label="Total" sortKey="total" sort={sort} onSort={onSort} numeric />
          <SortHead label="Due" sortKey="due" sort={sort} onSort={onSort} />
          {/* The field the rows are grouped by is in each group's header, so its column steps aside. */}
          {groupBy === 'status' ? null : <TableHead>Status</TableHead>}
        </TableRow>
      </TableHeader>
      {groups.map((group) => {
        const open = !collapsed.has(group.key);
        const bodyId = `${idBase}-t-${group.key}`;
        return (
          <TableBody key={group.key} id={bodyId}>
            {grouped ? (
              <TableRow>
                <TableHead scope="rowgroup" colSpan={groupBy === 'method' ? 6 : 7} className="bg-[var(--muted)] [padding-block:0]">
                  {/* The label stays in view when the table scrolls sideways. */}
                  <span className="sticky left-[var(--cell-padding-x,1rem)] inline-flex">
                    <GroupToggle group={group} open={open} controls={bodyId} onToggle={() => toggleGroup(group.key)} />
                  </span>
                </TableHead>
                {/* The group's sum sits in the Total column, so it reads down with the rows. */}
                <TableCell numeric className="whitespace-nowrap bg-[var(--muted)] font-semibold">
                  <span className="sr-only">Total </span>
                  {formatMoney(group.jobs.reduce((sum, j) => sum + totalOf(j), 0))}
                </TableCell>
                <TableCell colSpan={groupBy === 'method' ? 2 : 1} className="bg-[var(--muted)]" />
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
                      <TableCell className="whitespace-nowrap font-medium">{job.client}</TableCell>
                      <TableCell className="whitespace-nowrap">{job.garment}</TableCell>
                      {groupBy === 'method' ? null : <TableCell className="whitespace-nowrap">{job.method}</TableCell>}
                      <TableCell numeric>{formatCount(job.qty)}</TableCell>
                      <TableCell numeric>{formatMoney(job.unit)}</TableCell>
                      <TableCell numeric className="font-medium">{formatMoney(totalOf(job))}</TableCell>
                      <TableCell>
                        <Due job={job} />
                      </TableCell>
                      {groupBy === 'status' ? null : (
                        // No block padding: the badge is taller than a line of text and would stretch the row.
                        <TableCell className="[padding-block:0]">
                          <StatusChip status={job.status} />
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
                          className={`grid gap-2 p-[var(--surface-padding,1rem)] ${isSelected ? '[background-color:var(--interactive-selected)] [border-color:var(--interactive-selected-border)]' : ''}`}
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
              <IconButton variant="ghost" className="md:hidden" icon={<Menu className="size-5" aria-hidden="true" />} label="Menu" />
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
          <div className="hidden items-center gap-2 xl:flex">{viewControls(false)}</div>
          <Sheet>
            <SheetTrigger asChild>
              {/* A toolbar is a group of peers: ghost. */}
              <Button variant="ghost" className="xl:hidden">
                <SlidersHorizontal className="size-4" aria-hidden="true" />
                View
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:max-w-sm">
              <SheetHeader>
                <SheetTitle>View options</SheetTitle>
                <SheetDescription>Changes apply at once.</SheetDescription>
              </SheetHeader>
              {viewControls(true)}
            </SheetContent>
          </Sheet>
        </AppShellToolbar>

        <AppShellPanes>
          <AppShellPane aria-label="Jobs" className="md:flex md:flex-col md:bg-[var(--card)] md:[overflow:hidden]">
            {/* The view bar keeps one height in both states, so selecting rows never moves the table. */}
            <div
              ref={barRef}
              tabIndex={-1}
              className="flex min-h-[calc(var(--touch-target-min)+var(--space-2))] shrink-0 items-center gap-2 border-b border-[var(--border)] bg-[var(--card)] px-[var(--cell-padding-x,1rem)] py-1 focus-visible:outline-none max-md:sticky max-md:top-0 max-md:z-[2]"
            >
              {count ? (
                <>
                  <span className="mr-2 whitespace-nowrap font-semibold">
                    <span className={num}>{formatCount(count)}</span> selected
                  </span>
                  {/* Bulk actions are peers in a bar: secondary, the accent stays for the commit in the sheet. */}
                  <Button variant="secondary" size="compact" onClick={() => openBulk('move')}>
                    Move to
                  </Button>
                  <Button variant="secondary" size="compact" onClick={() => openBulk('assign')}>
                    Assign
                  </Button>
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
              {/* The bar's right end: the last result or the sort, then the density switch if a proposal shows it. */}
              <div className="ml-auto flex min-w-0 items-center gap-4">
                {count ? null : result ? (
                  <p className="flex min-w-0 items-center gap-2 text-[var(--tone-success-foreground)] max-md:hidden">
                    <Check className="size-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{result}</span>
                  </p>
                ) : (
                  <p className="min-w-0 truncate text-[var(--muted-foreground)] max-lg:hidden">
                    {grouped ? `Grouped by ${groupBy}, sorted` : 'Sorted'} by {SORT_NAMES[sort.key]}, {sort.dir === 'asc' ? 'lowest first' : 'highest first'}
                  </p>
                )}
                <DensitySwitch density={density} onDensity={setDensity} />
              </div>
            </div>

            {/* The region whose density the page controls. data-big-table marks a table with many
                columns, the one kind of screen a density option may treat apart (proposals/a-opt-density-*). */}
            <div data-big-table="" data-density={density === 'default' ? undefined : density} className="md:min-h-0 md:flex-1">
              {visible.length ? (
                <ResponsiveCollection className={regionFit} desktop={table} mobile={cards} />
              ) : (
                <div className="p-[var(--surface-padding,1rem)]">
                  <EmptyState
                    title="No jobs match your search"
                    description={`Nothing in production matches "${query.trim()}".`}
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

      {/* Move and assign: a side panel spends its own accent, on the action that commits. */}
      <Sheet
        open={bulk !== null}
        onOpenChange={(open) => {
          if (!open && !pending) setBulk(null);
        }}
      >
        <SheetContent
          side="right"
          closeDisabled={pending}
          className="w-full sm:max-w-md"
          onCloseAutoFocus={(event) => {
            // After a commit the bar that opened the sheet has changed: focus lands on it, where the result is.
            if (committed.current) {
              event.preventDefault();
              committed.current = false;
              barRef.current?.focus();
            }
          }}
        >
          <SheetHeader>
            <SheetTitle>{bulk === 'assign' ? `Assign ${jobsWord(count)}` : `Move ${jobsWord(count)}`}</SheetTitle>
            <SheetDescription>
              {bulk === 'assign' ? 'Choose the station that runs them. The queue on that station updates at once.' : 'Choose the status they move to.'}
            </SheetDescription>
          </SheetHeader>
          <Field>
            <ChoiceGroup
              variant="rows"
              aria-label={bulk === 'assign' ? 'Station' : 'Status'}
              disabled={pending}
              value={target}
              onValueChange={(next) => {
                setTarget(next);
                setMissing(false);
              }}
              choices={
                bulk === 'assign'
                  ? STATIONS.map((s) => ({ value: s, label: s, detail: `${jobs.filter((j) => j.station === s).length} queued` }))
                  : STATUSES.map((s) => ({ value: s.key, label: s.label, detail: jobs.filter((j) => j.status === s.key).length }))
              }
            />
            {missing ? <FieldError>{bulk === 'assign' ? 'Choose a station.' : 'Choose a status.'}</FieldError> : null}
          </Field>
          <SheetFooter>
            <Button variant="secondary" disabled={pending} onClick={() => setBulk(null)}>
              Cancel
            </Button>
            <Button pending={pending} onClick={commitBulk}>
              {bulk === 'assign' ? `Assign ${jobsWord(count)}` : `Move ${jobsWord(count)}`}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Announces selection and results; rendered after the stack, never inside a gap (D-51). */}
      <p className="sr-only" role="status">
        {count ? `${formatCount(count)} selected` : result}
      </p>
    </div>
  );
}
