// Proposal page (ECH-527): the project record, the GitHub issue page and Polaris two-column page
// pattern, built only from registry components so every token set and proposal restyles it.
// Geometry reads the token hooks: --content-max (main column), --surface-padding (pane inset),
// --nav-item-height and --toolbar-height through the shared nav, the table hooks through Table.
// Sample data only: a fictional decoration shop, see queue-data.ts.
import * as React from 'react';
import { ChevronRight, FileText, Paperclip } from 'lucide-react';
import { AppShell, AppShellPane, AppShellPanes, AppShellToolbar } from '@/components/ui/app-shell';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DescriptionDetails, DescriptionList, DescriptionTerm } from '@/components/ui/description-list';
import { EmptyState } from '@/components/ui/empty-state';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ResponsiveCollection } from '@/components/ui/responsive-collection';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StatusBadge } from '@/components/ui/status-badge';
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { DATA, DueDate, FAKE_DELAY, JobStatus, MethodChips, MUTED, NUM, OpsPhoneNav, OpsSidebar, Person, SMALL } from './OpsQueue';
import {
  type Activity,
  getJobs,
  getRecordCode,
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
  saveJob,
  STATUS,
  STATUS_ORDER,
  type StatusId,
  total,
  type ViewId,
} from './queue-data';
import './ops-queue.css';

const PAYMENT_TONE: Record<PaymentId, 'neutral' | 'warning' | 'success' | 'info'> = {
  'not-invoiced': 'neutral',
  'payment-due': 'warning',
  'deposit-due': 'warning',
  'deposit-received': 'info',
  paid: 'success',
};

function ActivityThread({ entries }: { entries: Activity[] }) {
  return (
    <ol className="m-0 grid list-none gap-4 p-0">
      {entries.map((entry, index) => (
        <li key={`${entry.when}-${index}`} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
          <Avatar name={entry.who} />
          <div className="grid gap-px">
            <p className="m-0"><span className="font-semibold">{entry.who}</span> {entry.text}</p>
            <p className={`m-0 ${SMALL} ${MUTED} ${NUM}`}>{entry.when}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function FileList({ job }: { job: Job }) {
  return (
    <ul className={`m-0 grid list-none gap-2 p-0 ${SMALL}`}>
      {job.files.map((file) => (
        <li key={file.name} className="flex min-w-0 items-center gap-2">
          <Paperclip className={`size-4 shrink-0 ${MUTED}`} aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate">{file.name}</span>
          <span className={`shrink-0 ${MUTED} ${NUM}`}>{file.size}</span>
        </li>
      ))}
    </ul>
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

export function OpsRecord() {
  const timers = React.useRef<number[]>([]);
  const [job, setJob] = React.useState<Job>(() => getJobs().find((item) => item.code === getRecordCode()) ?? getJobs()[0]);
  const [notes, setNotes] = React.useState(job.notes);
  const [saving, setSaving] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  const [sending, setSending] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState('');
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
      setSending(false);
      setAnnouncement(`${STATUS[action.to].label}. ${action.activity.charAt(0).toUpperCase()}${action.activity.slice(1)}.`);
    });
  };

  // A status picked by hand lands at once: a local change with nothing to wait for.
  const changeStatus = (status: StatusId) => {
    if (status === job.status) return;
    update({ ...job, status, activity: log(job, `changed the status to ${STATUS[status].label.toLowerCase()}`) });
    setAnnouncement(`Status: ${STATUS[status].label}`);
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

  const nav = { current: 'queue' as ViewId, jobs: getJobs(), onNavigate: (view: ViewId) => openQueue(view) };

  return (
    <div>
      <AppShell className="oq-shell">
        <OpsSidebar {...nav} />

        <AppShellToolbar>
          <OpsPhoneNav {...nav} />
          <nav aria-label="Breadcrumb" className="mr-auto min-w-0">
            <ol className={`m-0 flex list-none items-center gap-1 p-0 ${SMALL}`}>
              <li>
                {/* Navigation that reads as text: the link variant, never the accent. */}
                <Button variant="link" onClick={() => openQueue('queue')}>Job queue</Button>
              </li>
              <li aria-hidden="true" className={`flex ${MUTED}`}><ChevronRight className="size-4" /></li>
              <li className="min-w-0 truncate"><span aria-current="page" className={DATA}>{job.code}</span></li>
            </ol>
          </nav>
        </AppShellToolbar>

        <AppShellPanes>
          <AppShellPane aria-label="Project record">
            {/* The pane's one inset; the cards inside carry their own. */}
            <div className="oq-record p-[var(--surface-padding,1rem)]">
              <div className="oq-record-main">
                <header className="flex flex-wrap items-start justify-between gap-4">
                  <div className="grid min-w-0 gap-2">
                    <h1 className="ud-h1 m-0">{job.title}</h1>
                    <div className={`flex flex-wrap items-center gap-2 ${SMALL} ${MUTED}`}>
                      <JobStatus status={job.status} />
                      <span>{job.client}</span>
                      <span aria-hidden="true">·</span>
                      <DueDate job={job} />
                    </div>
                    <p className={`m-0 ${SMALL}`}><span className="font-semibold">Next step:</span> {nextStep(job)}</p>
                  </div>
                  {/* The screen's one accent-filled control: it commits work. */}
                  {action ? <Button pending={sending} onClick={advance}>{action.label}</Button> : null}
                </header>

                <Tabs defaultValue="overview" className="grid grid-cols-[minmax(0,1fr)] gap-4">
                  <TabsList aria-label="Record sections" className="justify-self-start">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="files">Files</TabsTrigger>
                    <TabsTrigger value="history">History</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="mt-0 grid grid-cols-[minmax(0,1fr)] gap-4">
                    <Card>
                      <CardHeader>
                        <CardTitle as="h2">Line items</CardTitle>
                      </CardHeader>
                      {/* A phone gets the lines as a list, so the totals are never off screen. */}
                      <ResponsiveCollection
                        desktop={<LineTable job={job} />}
                        mobile={<LineList job={job} />}
                      />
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

                    <Card>
                      <CardHeader>
                        <CardTitle as="h2">Activity</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ActivityThread entries={job.activity} />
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
                          {job.files.map((file) => (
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
                    </Card>
                  </TabsContent>

                  <TabsContent value="history" className="mt-0">
                    <EmptyState title="No earlier versions" description="Changes to the line items and prices will show here, with who made them." />
                  </TabsContent>
                </Tabs>
              </div>

              <aside aria-label="Properties" className="oq-record-side">
                <Card>
                  <CardHeader>
                    <CardTitle as="h2">Details</CardTitle>
                  </CardHeader>
                  <CardContent className="grid gap-4">
                    <Field>
                      <FieldLabel id={`${ids}-status`}>Status</FieldLabel>
                      <Select value={job.status} onValueChange={(value) => changeStatus(value as StatusId)}>
                        <SelectTrigger aria-labelledby={`${ids}-status`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUS_ORDER.map((id) => <SelectItem key={id} value={id}>{STATUS[id].label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor={`${ids}-due`}>Due date</FieldLabel>
                      <Input id={`${ids}-due`} type="date" value={job.due} onChange={(event) => event.target.value && update({ ...job, due: event.target.value })} className={NUM} />
                    </Field>
                    <DescriptionList className={`items-baseline border-t border-[var(--border)] pt-4 ${SMALL}`}>
                      <DescriptionTerm>Client</DescriptionTerm>
                      <DescriptionDetails>{job.client}</DescriptionDetails>
                      <DescriptionTerm>Contact</DescriptionTerm>
                      <DescriptionDetails>{job.contact}</DescriptionDetails>
                      <DescriptionTerm>Owner</DescriptionTerm>
                      <DescriptionDetails><Person name={job.assignee} /></DescriptionDetails>
                      <DescriptionTerm>Payment</DescriptionTerm>
                      <DescriptionDetails>
                        <StatusBadge tone={PAYMENT_TONE[job.payment]} wrap>
                          {PAYMENT[job.payment]}
                        </StatusBadge>
                      </DescriptionDetails>
                      <DescriptionTerm>Methods</DescriptionTerm>
                      <DescriptionDetails><MethodChips job={job} /></DescriptionDetails>
                    </DescriptionList>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle as="h2">Files</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <FileList job={job} />
                  </CardContent>
                </Card>
              </aside>
            </div>
          </AppShellPane>
        </AppShellPanes>
      </AppShell>

      {/* Idle until something lands; outside every gap, so it takes no room. */}
      <p role="status" className="sr-only">{announcement}</p>
    </div>
  );
}
