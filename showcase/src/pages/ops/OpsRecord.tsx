// Proposal page (ECH-527): the project record, the GitHub issue page and Polaris two-column page
// pattern, built only from registry components so every token set and proposal restyles it.
// Wave 4 slice 4 (W4-27, D-97, D-101 proposed): the record on RecordLayout. The title and the next
// step are EditableText; status, owner, due and payment are ghost Pickers in a PropertyList that
// apply on pick with Annuler for 8s (Kaleb, Q3: "Apply now, 8s Annuler toast (Recommended)"); the
// invoice is read-only with its reason; the fake API refuses one owner, with an error toast and the
// value put back; the activity is a Timeline in its own tab; the foot says who made the record and
// when it last changed.
// Wave 4 slice 5 (W4-28, W4-29, Δ-210 proposed): the top is AppShellHeader, its breadcrumbs
// "Production / Job queue / J-2431" (a back chevron and "Job queue" on a phone), the title, the status and the facts
// under it, the "•••" menu and the one accent; the due date is the DatePicker and the pickup time a
// TimeField in the properties; the sidebar folds to the rail by its toggle or Ctrl+\.
// Geometry reads the token hooks: --content-max and --record-side-width through RecordLayout,
// --surface-padding (pane inset), the table hooks through Table.
// Sample data only: a fictional decoration shop, see queue-data.ts.
import * as React from 'react';
import { Archive, ArrowRightLeft, Ellipsis, FileText, Link2, Trash2, UserRound } from 'lucide-react';
import { AppShell, AppShellHeader, AppShellPane, AppShellPanes } from '@/components/ui/app-shell';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { formatDay, formatTime } from '@/components/ui/date-core';
import { DatePicker } from '@/components/ui/date-picker';
import { EditableText } from '@/components/ui/editable-text';
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuSub, MenuSubContent, MenuSubTrigger, MenuTrigger } from '@/components/ui/menu';
import { Picker, type PickerOption } from '@/components/ui/picker';
import { Progress } from '@/components/ui/progress';
import { Property, PropertyFoot, PropertyList } from '@/components/ui/property-list';
import { RecordHeader, RecordLayout, RecordMain, RecordSidebar } from '@/components/ui/record-layout';
import { ResponsiveCollection } from '@/components/ui/responsive-collection';
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { TimeField } from '@/components/ui/time-field';
import { Timeline, TimelineComment } from '@/components/ui/timeline';
import { toast } from '@/components/ui/toaster';
import { useSidebarMode } from '@/components/ui/nav-item';
import { ActivityTimeline, NOW, whenOf, ZONE } from './activity';
import { DATA, DueDate, FAKE_DELAY, JobStatus, methodWords, MUTED, NUM, OpsCrumbLink, OpsPhoneNav, OpsSidebar, OpsSidebarToggle, queueHref, SMALL } from './OpsQueue';
import {
  type Activity,
  getJobs,
  getRecordCode,
  isOverdue,
  type Job,
  lineQuantity,
  ME,
  money,
  nextAction,
  nextStep,
  openQueue,
  PAYMENT,
  type PaymentId,
  quantity,
  removeJob,
  restoreJob,
  saveJob,
  STATUS,
  STATUS_ORDER,
  type StatusId,
  TODAY,
  total,
  type ViewId,
} from './queue-data';
import './ops-queue.css';
import './ops-record.css';

// W3-34 (D-95 proposed): an upload in progress in the Files tab. The bar says how far it has gone, in
// words too (ban 11); the preview fakes the transfer, 3.4 MB in about 11 seconds, then the file joins the
// list above it. Under reduced motion the bar still fills, it just does not ease.
const UPLOAD = { name: 'Revised artwork v3.pdf', kind: 'Artwork', size: '3.4 MB', total: 3.4 };

function Upload({ onDone }: { onDone: () => void }) {
  const [sent, setSent] = React.useState(1.2);
  const done = sent >= UPLOAD.total;
  React.useEffect(() => {
    if (done) {
      const timer = window.setTimeout(onDone, 1200);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => setSent((value) => Math.min(UPLOAD.total, Math.round((value + 0.1) * 10) / 10)), 500);
    return () => window.clearTimeout(timer);
  }, [sent, done, onDone]);
  const words = done ? `${UPLOAD.name} uploaded` : `${sent.toFixed(1)} of ${UPLOAD.total} MB sent`;
  return (
    <div className="grid gap-2 border-t border-[var(--border)] px-[var(--surface-padding,1rem)] py-3" data-testid="record-upload">
      <div className={`flex min-w-0 items-center gap-2 ${SMALL}`}>
        <FileText className={`size-4 shrink-0 ${MUTED}`} aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">{UPLOAD.name}</span>
        <span className={`shrink-0 ${MUTED} ${NUM}`} aria-hidden="true">
          {done ? 'Uploaded' : `${sent.toFixed(1)} of ${UPLOAD.total} MB`}
        </span>
      </div>
      <Progress value={sent} max={UPLOAD.total} label={`Uploading ${UPLOAD.name}`} valueText={words} />
    </div>
  );
}

function LineTable({ job }: { job: Job }) {
  return (
    <Table scrollLabel="Line items">
      <TableHeader>
        <TableRow>
          <TableHead>Garment</TableHead>
          <TableHead>Decoration</TableHead>
          <TableHead>Sizes</TableHead>
          <TableHead numeric>Qty</TableHead>
          <TableHead numeric className="whitespace-nowrap">Unit price</TableHead>
          <TableHead numeric>Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {job.lines.map((line) => (
          <TableRow key={`${line.garment}-${line.decoration}`}>
            <TableCell className="font-medium">{line.garment}</TableCell>
            <TableCell className="whitespace-nowrap">
              {line.decoration}
              <span className={`block ${SMALL} ${MUTED}`}>{line.method}</span>
            </TableCell>
            {/* Wraps between sizes, never inside one. */}
            <TableCell className={NUM}>
              {line.sizes.map(([size, q], index) => (
                <React.Fragment key={size}>{index ? ', ' : null}<span className="whitespace-nowrap">{size} {q}</span></React.Fragment>
              ))}
            </TableCell>
            <TableCell numeric>{lineQuantity(line)}</TableCell>
            <TableCell numeric className="whitespace-nowrap">{money.format(line.unitPrice)}</TableCell>
            <TableCell numeric className="whitespace-nowrap">{money.format(lineQuantity(line) * line.unitPrice)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={3} className="font-semibold">Subtotal</TableCell>
          <TableCell numeric className="font-semibold">{quantity(job)}</TableCell>
          <TableCell><span className="sr-only">No unit price</span></TableCell>
          <TableCell numeric className="whitespace-nowrap font-semibold">{money.format(total(job))}</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}

// The same lines on a phone: one block each, its total at the end of its first line.
// A list, not a table: no line between its rows (D-70), their own space separates them, and they
// start on the card's own inset. The subtotal sits under a rule, as the table's footer does.
function LineList({ job }: { job: Job }) {
  const row = 'grid gap-1 px-[var(--surface-padding,1rem)] py-[var(--space-3)]';
  return (
    <ul className="m-0 list-none p-0">
      {job.lines.map((line) => (
        <li key={`${line.garment}-${line.decoration}`} className={row}>
          <span className="flex items-baseline justify-between gap-4">
            <span className="font-medium">{line.garment}</span>
            <span className={`whitespace-nowrap font-medium ${NUM}`}>{money.format(lineQuantity(line) * line.unitPrice)}</span>
          </span>
          <span className={`${SMALL} ${MUTED}`}>{line.decoration}, {line.method}</span>
          <span className={`${SMALL} ${MUTED} ${NUM}`}>{line.sizes.map(([size, q]) => `${size} ${q}`).join(', ')}</span>
          <span className={`${SMALL} ${MUTED}`}><span className={NUM}>{lineQuantity(line)}</span> at <span className={NUM}>{money.format(line.unitPrice)}</span></span>
        </li>
      ))}
      <li className={`${row} border-t border-[var(--border)] bg-[var(--muted)]`}>
        <span className="flex items-baseline justify-between gap-4 font-semibold">
          <span>Subtotal, <span className={NUM}>{quantity(job)}</span> pieces</span>
          <span className={`whitespace-nowrap ${NUM}`}>{money.format(total(job))}</span>
        </span>
      </li>
    </ul>
  );
}

// The fake API refuses this owner: she is away. The Picker puts the value back and the page says
// why in an error toast (D-97: a refusal restores the value).
const AWAY: Record<string, string> = { Rosalie: 'Rosalie is away until Monday. Give it to someone on shift.' };

const STATUS_ITEMS: PickerOption[] = STATUS_ORDER.map((id) => ({ value: id, label: STATUS[id].label }));
const PAYMENT_ITEMS: PickerOption[] = (Object.keys(PAYMENT) as PaymentId[]).map((id) => ({ value: id, label: PAYMENT[id] }));

export function OpsRecord() {
  const timers = React.useRef<number[]>([]);
  const [job, setJob] = React.useState<Job>(() => getJobs().find((item) => item.code === getRecordCode()) ?? getJobs()[0]);
  const [notes, setNotes] = React.useState(job.notes);
  const [saving, setSaving] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  const [sending, setSending] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState('');
  // The next step a person wrote over the one the status gives.
  const [nextNote, setNextNote] = React.useState<string | null>(null);
  // A comment's text, kept beside its activity line.
  const [bodies, setBodies] = React.useState(() => new Map<Activity, string>());
  const [comment, setComment] = React.useState('');
  const ids = React.useId();

  React.useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), []);
  const later = (fn: () => void) => timers.current.push(window.setTimeout(fn, FAKE_DELAY));

  const update = (next: Job) => {
    saveJob(next);
    setJob(next);
  };
  const log = (current: Job, text: string): Activity[] => [{ who: ME, text, when: 'Just now' }, ...current.activity];

  const action = nextAction(job);
  const advance = () => {
    if (!action) return;
    setSending(true);
    later(() => {
      setJob((current) => {
        const next = { ...current, status: action.to, payment: action.payment ?? current.payment, activity: log(current, action.activity) };
        saveJob(next);
        return next;
      });
      setNextNote(null);
      setSending(false);
      setAnnouncement(`${STATUS[action.to].label}. ${action.activity.charAt(0).toUpperCase()}${action.activity.slice(1)}.`);
    });
  };

  // A status, an owner, a due date or a payment picked by hand lands at once: a local change with
  // nothing to wait for. The toast offers Undo for 8s and Ctrl+Z puts it back after (D-77, Kaleb, Q3:
  // "Apply now, 8s Annuler toast"); the undo takes its activity line away too.
  const changeTo = (patch: Partial<Pick<Job, 'status' | 'assignee' | 'due' | 'payment'>>, text: string, said: string) => {
    const before = { status: job.status, assignee: job.assignee, due: job.due, payment: job.payment };
    const [entry] = log(job, text);
    update({ ...job, ...patch, activity: [entry, ...job.activity] });
    toast.undo(said, () => {
      setJob((current) => {
        const next = { ...current, ...before, activity: current.activity.filter((line) => line !== entry) };
        saveJob(next);
        return next;
      });
    });
  };
  const changeStatus = (status: StatusId) => {
    if (status === job.status) return;
    changeTo({ status }, `changed the status to ${STATUS[status].label.toLowerCase()}`, `Moved ${job.code} to ${STATUS[status].label}`);
  };
  const assign = (assignee: string) => {
    if (assignee === job.assignee) return;
    changeTo({ assignee }, `gave it to ${assignee}`, `Gave ${job.code} to ${assignee}`);
  };
  const owners = Array.from(new Set(getJobs().map((item) => item.assignee))).sort((a, b) => a.localeCompare(b));
  const ownerItems: PickerOption[] = owners.map((name) => ({ value: name, label: name }));
  const pickOwner = (name: string | null) => {
    if (!name || name === job.assignee) return;
    const away = AWAY[name];
    if (!away) return assign(name);
    return new Promise<void>((_, reject) => later(() => reject(new Error(away))));
  };
  const moveDue = (due: string | null) => {
    if (!due || due === job.due) return;
    changeTo({ due }, `moved the due date to ${formatDay(due, TODAY, 'en')}`, `Due ${formatDay(due, TODAY, 'en')} on ${job.code}`);
  };
  // The pickup time (W4-29): a TimeField in the properties, between the shop's sample hours. The
  // preview keeps it on the page only; it applies at once with its Undo, as the other properties do.
  const [pickup, setPickup] = React.useState<string | null>(null);
  const setPickupTime = (time: string | null) => {
    if (time === pickup) return;
    const before = pickup;
    // The words say the time as the field shows it ("2:30 p.m.").
    const said = time ? formatTime(time, 'en') : '';
    const [entry] = log(job, time ? `set the pickup time to ${said}` : 'cleared the pickup time');
    setPickup(time);
    update({ ...job, activity: [entry, ...job.activity] });
    toast.undo(time ? `Pickup at ${said} for ${job.code}` : `Pickup time cleared on ${job.code}`, () => {
      setPickup(before);
      setJob((current) => {
        const next = { ...current, activity: current.activity.filter((line) => line !== entry) };
        saveJob(next);
        return next;
      });
    });
  };
  const changePayment = (payment: string | null) => {
    if (!payment || payment === job.payment) return;
    const id = payment as PaymentId;
    changeTo({ payment: id }, `changed the payment to ${PAYMENT[id].toLowerCase()}`, `${job.code}: ${PAYMENT[id]}`);
  };

  // The title and the next step, edited in place, each with its Undo (D-97).
  const rename = (title: string) => update({ ...job, title });
  const shownNext = nextNote ?? nextStep(job);

  const addComment = () => {
    const text = comment.trim();
    if (!text) return;
    const [entry] = log(job, 'commented');
    update({ ...job, activity: [entry, ...job.activity] });
    setBodies((current) => new Map(current).set(entry, text));
    setComment('');
    setAnnouncement('Comment added');
  };

  // W2-24: the record's "•••" menu. Archive applies with its undo; Delete confirms first (D-81).
  const [archived, setArchived] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);
  // The Files tab's upload (W3-34): it runs once a visit, then its file joins the list.
  const [uploaded, setUploaded] = React.useState(false);
  const finishUpload = React.useCallback(() => setUploaded(true), []);
  const copyLink = () => {
    void navigator.clipboard?.writeText(`${window.location.origin}/jobs/${job.code}`).catch(() => undefined);
    toast.success('Link copied', { description: job.code });
  };
  const archive = () => {
    const removed = removeJob(job.code);
    if (!removed) return;
    setArchived(true);
    toast.undo(`Archived ${job.code}`, () => {
      restoreJob(removed.job, removed.index);
      setArchived(false);
    }, { description: job.title });
  };
  const remove = async () => {
    await new Promise((resolve) => window.setTimeout(resolve, FAKE_DELAY));
    removeJob(job.code);
    toast(`Deleted ${job.code}`);
    openQueue('queue');
  };

  const saveNotes = () => {
    setSaving(true);
    setSaved(false);
    later(() => {
      setJob((current) => {
        const next = { ...current, notes };
        saveJob(next);
        return next;
      });
      setSaving(false);
      setSaved(true);
      setAnnouncement('Notes saved');
    });
  };

  // The foot: the oldest line made the record, the newest last changed it.
  const first = job.activity[job.activity.length - 1];
  const last = job.activity[0];
  const invoiced = job.payment !== 'not-invoiced';

  const nav = { current: 'queue' as ViewId, jobs: getJobs(), onNavigate: (view: ViewId) => openQueue(view) };
  // The sidebar's mode, kept per person (W4-28, D-103): the toggle and Ctrl+\ fold it to the rail.
  const sidebar = useSidebarMode();
  const done = job.status === 'ready' || job.status === 'picked-up';

  return (
    <div>
      <AppShell className="oq-shell" sidebar={sidebar.mode}>
        <OpsSidebar {...nav} folded={sidebar.folded} />

        {/* The page's head (W4-29, D-102 proposed): where it sits, its "•••" and its one accent, then the
            title, its status and its facts. On a phone the trail is a back chevron and "Job queue", and the accent
            takes the width under the title. */}
        <AppShellHeader
          breadcrumbs={
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <OpsPhoneNav {...nav} />
              <OpsSidebarToggle sidebar={sidebar} />
              <Breadcrumbs
                lang="en"
                className="min-w-0"
                items={[{ label: 'Production' }, { label: 'Job queue', href: queueHref() }, { label: <span className={DATA}>{job.code}</span> }]}
                linkAs={OpsCrumbLink}
              />
            </div>
          }
          actions={
            /* Everything else about the job, in one menu (W2-24); Copy link is in it. */
            <Menu>
              <MenuTrigger render={<Button variant="ghost" size="icon" aria-label={`More actions for ${job.code}`} data-testid="record-more" />}>
                <Ellipsis className="size-4" aria-hidden="true" />
              </MenuTrigger>
              <MenuContent aria-label={`Actions for ${job.code}`}>
                <MenuSub>
                  <MenuSubTrigger icon={<ArrowRightLeft />}>Move to</MenuSubTrigger>
                  <MenuSubContent aria-label="Statuses">
                    {STATUS_ORDER.map((id) => (
                      <MenuItem key={id} disabled={id === job.status} onClick={() => changeStatus(id)}>
                        {STATUS[id].label}
                      </MenuItem>
                    ))}
                  </MenuSubContent>
                </MenuSub>
                <MenuSub>
                  <MenuSubTrigger icon={<UserRound />}>Assign to</MenuSubTrigger>
                  <MenuSubContent aria-label="Owners">
                    {owners.map((name) => (
                      <MenuItem key={name} disabled={name === job.assignee} onClick={() => assign(name)}>
                        {name}
                      </MenuItem>
                    ))}
                  </MenuSubContent>
                </MenuSub>
                <MenuItem icon={<Link2 />} onClick={copyLink}>
                  Copy link
                </MenuItem>
                <MenuItem icon={<Archive />} disabled={archived} onClick={archive}>
                  Archive
                </MenuItem>
                <MenuSeparator />
                <MenuItem variant="destructive" icon={<Trash2 />} onClick={() => setDeleting(true)}>
                  Delete job
                </MenuItem>
              </MenuContent>
            </Menu>
          }
          /* The screen's one accent-filled control: it commits work. */
          accent={action && !archived ? <Button pending={sending} onClick={advance}>{action.label}</Button> : undefined}
          title={
            <EditableText
              label="Title"
              labelAs="hint"
              value={job.title}
              required
              onCommit={(next) => rename(next)}
              undo={{ label: (next) => `Renamed ${job.code}: ${next}` }}
              data-testid="record-title"
            />
          }
          /* The status is the record's one box (D-75); the client under the title. v5.2.0 (P-11): the
             header names the job and does not repeat the properties, so the due date is in the
             properties only, and comes up here only when it is late. */
          badge={<JobStatus status={job.status} />}
          description={
            isOverdue(job) ? (
              <span className="flex flex-wrap items-center gap-2">
                <span>{job.client}</span>
                <span aria-hidden="true">·</span>
                <DueDate job={job} form="full" />
              </span>
            ) : (
              job.client
            )
          }
        />

        <AppShellPanes>
          <AppShellPane aria-label="Project record">
            {/* The pane's one inset; the record's columns carry no card (D-71). */}
            <div className="or-record">
              <RecordLayout>
                <RecordHeader>
                  <p className={`or-next m-0 ${SMALL}`}>
                    <span className="font-semibold" aria-hidden="true">Next step:</span>
                    <EditableText
                      label="Next step"
                      value={shownNext}
                      placeholder="Add the next step"
                      onCommit={(next) => setNextNote(next)}
                      undo={{ label: (next) => (next.trim() ? `Next step: ${next}` : 'Next step cleared') }}
                      data-testid="record-next"
                    />
                  </p>
                  {archived ? (
                    <p className={`m-0 ${SMALL} ${MUTED}`} data-testid="record-archived">
                      Archived. It is off every list until you undo it.
                    </p>
                  ) : null}
                </RecordHeader>

                {/* The properties, beside the main column from 1024px, behind "Details" under it. */}
                <RecordSidebar data-testid="record-side">
                  <PropertyList>
                    <Property label="Status">
                      <Picker trigger="ghost" label="Status" items={STATUS_ITEMS} value={job.status} onValueChange={(value) => {
                          if (value) changeStatus(value as StatusId);
                        }} />
                    </Property>
                    <Property label="Owner">
                      <Picker
                        trigger="ghost"
                        label="Owner"
                        items={ownerItems}
                        value={job.assignee}
                        onValueChange={pickOwner}
                        onError={(error) =>
                          toast.error('Owner not changed', { description: error instanceof Error ? error.message : undefined })
                        }
                      />
                    </Property>
                    {/* The due date (W4-29, D-100): a typed day, a preset or the month, with the due words. */}
                    <Property label="Due">
                      <DatePicker
                        trigger="ghost"
                        due
                        done={done}
                        label="Due"
                        value={job.due}
                        required
                        today={TODAY}
                        lang="en"
                        onValueChange={moveDue}
                        data-testid="record-due"
                      />
                    </Property>
                    <Property label="Pickup time">
                      <TimeField
                        trigger="ghost"
                        aria-label="Pickup time"
                        value={pickup}
                        onValueChange={setPickupTime}
                        min="09:00"
                        max="17:00"
                        step={30}
                        defaultTime="15:00"
                        placeholder="Add a pickup time"
                        lang="en"
                        data-testid="record-pickup"
                      />
                    </Property>
                    <Property label="Payment">
                      <Picker trigger="ghost" label="Payment" items={PAYMENT_ITEMS} value={job.payment} onValueChange={changePayment} />
                    </Property>
                    {/* Facts in plain text (D-75): the status in the header is the record's one box. */}
                    <Property label="Methods">{methodWords(job)}</Property>
                    <Property label="Quantity">
                      <span className={NUM}>{quantity(job)}</span> pieces
                    </Property>
                    <Property label="Client">{job.client}</Property>
                    <Property label="Contact">{job.contact}</Property>
                    <Property
                      label="Invoice"
                      readOnly="An invoice is made and changed in Invoice Ninja, never here."
                      empty="Not invoiced yet"
                      data-testid="record-invoice"
                    >
                      {invoiced ? <span className={DATA}>{`INV-${job.code.slice(2)}`}</span> : null}
                    </Property>
                    <PropertyFoot
                      created={whenOf(first).at}
                      createdBy={first.who}
                      updated={last === first ? undefined : whenOf(last).at}
                      updatedBy={last === first ? undefined : last.who}
                      now={NOW}
                      zone={ZONE}
                    />
                  </PropertyList>
                </RecordSidebar>

                <RecordMain>
                  {/* The record's sections are underline tabs (W3-23, D-92 proposed): a page's sections, not
                      a choice of a few. The bar spans the column; the current tab is ink at 600 on a 2px bar. */}
                  <Tabs defaultValue="overview" className="grid grid-cols-[minmax(0,1fr)] gap-4">
                    <TabsList variant="underline" aria-label="Record sections">
                      <TabsTrigger value="overview">Overview</TabsTrigger>
                      <TabsTrigger value="files">Files</TabsTrigger>
                      <TabsTrigger value="activity">Activity</TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="mt-0 grid grid-cols-[minmax(0,1fr)] gap-4">
                      <Card>
                        <CardHeader>
                          <CardTitle as="h2">Line items</CardTitle>
                        </CardHeader>
                        {/* A phone gets the lines as a list, so the totals are never off screen. */}
                        <ResponsiveCollection mount="both" desktop={<LineTable job={job} />} mobile={<LineList job={job} />} />
                        <p className={`m-0 p-[var(--surface-padding,1.5rem)] ${SMALL} ${MUTED}`}>Prices before taxes (TPS and TVQ). Digitizing is included in the unit price.</p>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle as="h2" id={`${ids}-notes`}>Notes</CardTitle>
                          <CardDescription>For the shop, never shown to the client.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-3">
                          <Textarea aria-labelledby={`${ids}-notes`} placeholder="Add a note for the shop" value={notes} rows={4} onChange={(event) => { setNotes(event.target.value); setSaved(false); }} />
                          <div className="flex flex-wrap items-center gap-3">
                            <Button variant="secondary" pending={saving} onClick={saveNotes}>Save notes</Button>
                            {saved ? <span className={`${SMALL} ${MUTED}`}>Saved</span> : null}
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="files" className="mt-0">
                      <Card>
                        <CardHeader>
                          <CardTitle as="h2">Files</CardTitle>
                          <CardDescription>Artwork from the client, the proofs we sent and the stitch files.</CardDescription>
                        </CardHeader>
                        <Table scrollLabel="Files">
                          <TableHeader>
                            <TableRow>
                              <TableHead>Name</TableHead>
                              <TableHead>Kind</TableHead>
                              <TableHead numeric>Size</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {[...job.files, ...(uploaded ? [UPLOAD] : [])].map((file) => (
                              <TableRow key={file.name}>
                                <TableCell>
                                  <span className="inline-flex items-center gap-2"><FileText className={`size-4 shrink-0 ${MUTED}`} aria-hidden="true" />{file.name}</span>
                                </TableCell>
                                <TableCell>{file.kind}</TableCell>
                                <TableCell numeric className="whitespace-nowrap">{file.size}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                        {uploaded ? null : <Upload onDone={finishUpload} />}
                      </Card>
                    </TabsContent>

                    <TabsContent value="activity" className="mt-0">
                      {/* The activity and the comments (D-101 proposed): days over events, newest first. */}
                      <h2 className="sr-only">Activity</h2>
                      <Timeline data-testid="record-timeline">
                        <ActivityTimeline entries={job.activity} bodies={bodies} />
                        <TimelineComment>
                          <form
                            className="or-comment"
                            onSubmit={(event) => {
                              event.preventDefault();
                              addComment();
                            }}
                          >
                            <Textarea aria-label="Comment" placeholder="Write a comment for the team" rows={2} value={comment} onChange={(event) => setComment(event.target.value)} />
                            <Button type="submit" variant="secondary" disabled={!comment.trim()}>Comment</Button>
                          </form>
                        </TimelineComment>
                      </Timeline>
                    </TabsContent>
                  </Tabs>
                </RecordMain>
              </RecordLayout>
            </div>
          </AppShellPane>
        </AppShellPanes>
      </AppShell>

      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={`Delete ${job.code}`}
        description="The job, its lines and its files do not come back. Archive keeps it instead."
        onConfirm={remove}
        finalFocus={() => document.querySelector<HTMLElement>('[data-testid="record-more"]')}
      />

      {/* Idle until something lands; outside every gap, so it takes no room. */}
      <p role="status" className="sr-only">{announcement}</p>
    </div>
  );
}
