// Proposal page (ECH-527), "Shop floor, press screen": the operator screen at a heat
// press, used on a tablet, touch first. Built only from registry components and
// semantic tokens; every size it sets reads a token hook, so a proposal stylesheet
// loaded after dist/tokens.css restyles it. The shell carries data-density="floor", as Shop
// Floor pins it on <html>: 56px rows, 40px controls on a mouse, 52px on touch, a 16px body
// (D-70). Nothing on screen is set below the body size.
import * as React from 'react';
import { Check, Menu } from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { AppShell, AppShellPane, AppShellPanes, AppShellSidebar, AppShellToolbar } from '@/components/ui/app-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChoiceGroup } from '@/components/ui/choice-group';
import { DescriptionDetails, DescriptionList, DescriptionTerm } from '@/components/ui/description-list';
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer';
import { EmptyState } from '@/components/ui/empty-state';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { IconButton } from '@/components/ui/icon-button';
import { Lockup } from '@/components/ui/lockup';
import { NavItem } from '@/components/ui/nav-item';
import { ProgressRing } from '@/components/ui/progress-ring';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { StatusBadge } from '@/components/ui/status-badge';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/toaster';

// Sample data: fictional businesses, as in the other showcase fixtures. The codes match the
// production table page, where these jobs are assigned to Heat press 2.
interface FloorJob {
  code: string;
  client: string;
  title: string;
  garment: string;
  placement: string;
  method: 'DTF' | 'Patches';
  qty: number;
  done: number;
  artwork: string;
  due: string;
  ready: boolean;
  settings: { temperature: number; time: number; pressure: string; peel: string };
}

const QUEUE: FloorJob[] = [
  { code: 'UD-2047', client: 'Northline Co.', title: 'Crew hoodies', garment: 'Hoodie, forest green', placement: 'Left chest, 9 cm', method: 'DTF', qty: 60, done: 36, artwork: 'northline-crest.png', due: 'today', ready: true, settings: { temperature: 150, time: 12, pressure: 'Medium, 40 psi', peel: 'Cold peel' } },
  { code: 'UD-2042', client: 'Studio Québec', title: 'Staff tees', garment: 'Tee, natural', placement: 'Front centre, 28 cm', method: 'DTF', qty: 120, done: 0, artwork: 'studio-qc-front.png', due: 'tomorrow', ready: true, settings: { temperature: 150, time: 10, pressure: 'Medium, 40 psi', peel: 'Cold peel' } },
  { code: 'UD-2048', client: 'Atelier Montréal', title: 'Shop aprons', garment: 'Apron, black', placement: 'Centre chest, 20 cm', method: 'DTF', qty: 24, done: 0, artwork: 'atelier-apron.png', due: 'Dec 14', ready: true, settings: { temperature: 155, time: 12, pressure: 'Firm, 50 psi', peel: 'Cold peel' } },
  { code: 'UD-2043', client: 'Northline Co.', title: 'Patch caps', garment: 'Trucker cap, khaki', placement: 'Front, 7 cm patch', method: 'Patches', qty: 48, done: 0, artwork: 'northline-patch.png', due: 'Dec 15', ready: true, settings: { temperature: 160, time: 15, pressure: 'Firm, 50 psi', peel: 'Warm peel' } },
  { code: 'UD-2058', client: 'Club exemple', title: 'Patch caps', garment: 'Trucker cap, black', placement: 'Front, 7 cm patch', method: 'Patches', qty: 48, done: 0, artwork: 'club-patch.png', due: 'Dec 18', ready: false, settings: { temperature: 160, time: 15, pressure: 'Firm, 50 psi', peel: 'Warm peel' } },
  { code: 'UD-2067', client: 'Ligue exemple', title: 'Team shorts', garment: 'Shorts, black', placement: 'Left leg, 8 cm', method: 'DTF', qty: 96, done: 0, artwork: 'ligue-leg.png', due: 'Dec 15', ready: true, settings: { temperature: 145, time: 8, pressure: 'Light, 30 psi', peel: 'Hot peel' } },
];

const STEPS = ['Prepare', 'Press', 'Check', 'Pack'];
const PRESS_STEP = 1;
const REASONS = [
  { value: 'lift', label: 'Transfer lifts or cracks' },
  { value: 'artwork', label: 'Artwork looks wrong' },
  { value: 'garment', label: 'Wrong garment or colour' },
  { value: 'damage', label: 'Garment damaged' },
  { value: 'machine', label: 'Press not heating right' },
];
const STATIONS = [
  { name: 'Heat press 1', count: 3 },
  { name: 'Heat press 2', count: QUEUE.length },
  { name: 'Embroidery 1', count: 4 },
  { name: 'Embroidery 2', count: 2 },
  { name: 'DTF printer', count: 6 },
  { name: 'Packing', count: 7 },
];
const STATION = 'Heat press 2';
const PENDING_MS = 600;
const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

// Internal navigation goes through the app's link primitive (ban 17): replace this
// stub with next/link or react-router's Link.
const Link = (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => <a {...props} />;

const num = '[font-family:var(--font-numeric)] [font-variant-numeric:var(--font-numeric-variant)]';
const code = '[font-family:var(--font-data)]';
// A badge is 12px by default; the floor reads nothing under the body size.
// The badge keeps its own line height: a font size after it in cn drops the badge's leading.
const floorBadge = 'text-[length:var(--text-body)] leading-[var(--text-xs-leading,1rem)]';

// Showcase glue. The preview box stands in for the tablet's screen: from md the shell
// fills a fixed frame, as the task tool's does; below md the frame is the phone's
// viewport and scrolls, so the action bar sticks to its bottom as it would on a phone.
// A device or compare frame (?embed=1) is a window of its own, so there the frame is the window.
const frame = 'relative h-[100svh] overflow-y-auto md:overflow-hidden md:[.showcase-preview_&]:h-[46rem]';
// Floor screens run on tablets: the sidebar waits for lg, and below it the nav opens from the menu.
// AppShell sets the body size itself (W1-10); the floor density gives it 16px.
const shellFit = 'min-h-full md:h-full md:max-lg:[grid-template-columns:minmax(0,1fr)] [font-family:var(--font-body)]';


function Nav({ current, onNavigate }: { current: string; onNavigate: (name: string) => void }) {
  return (
    <nav aria-label="Stations" className="flex flex-col gap-px p-2">
      {STATIONS.map((s) => (
        // Navigation is chrome, never the accent: NavItem marks the current station as a tab of the work panel.
        <NavItem key={s.name} asChild current={s.name === current} count={s.count}>
          <Link
            href={`#${s.name.toLowerCase().replace(/ /g, '-')}`}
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

function Stepper({ job, step }: { job: FloorJob; step: number }) {
  return (
    <ol aria-label={`Steps for ${job.code}`} className="grid grid-cols-4 gap-2">
      {STEPS.map((label, i) => {
        const state = i < step ? 'done' : i === step ? 'current' : 'todo';
        return (
          // The current step is told by its filled marker, its weight and the word "Now", not by colour alone.
          <li
            key={label}
            aria-current={state === 'current' ? 'step' : undefined}
            className={`grid min-h-[var(--row-height,var(--touch-target-min))] content-start gap-2 border-t-4 pt-3 ${
              state === 'current'
                ? 'border-[var(--interactive-selected-border)]'
                : state === 'done'
                  ? 'border-[var(--tone-success-border)]'
                  : 'border-[var(--border)]'
            }`}
          >
            <span className="flex flex-wrap items-center gap-2">
              <span
                aria-hidden="true"
                className={`grid size-8 shrink-0 place-items-center rounded-full border-2 font-semibold ${num} ${
                  state === 'current'
                    ? 'border-[var(--interactive-selected-border)] bg-[var(--interactive-selected)] text-[var(--interactive-selected-foreground)]'
                    : state === 'done'
                      ? 'border-[var(--tone-success-border)] bg-[var(--tone-success-surface)] text-[var(--tone-success-foreground)]'
                      : 'border-[var(--border)] text-[var(--muted-foreground)]'
                }`}
              >
                {state === 'done' ? <Check className="size-4" /> : i + 1}
              </span>
              <span className={`[font-size:var(--text-h3)] ${state === 'current' ? 'font-semibold' : state === 'todo' ? 'text-[var(--muted-foreground)]' : ''}`}>
                {label}
              </span>
            </span>
            <span className={state === 'current' ? 'font-semibold text-[var(--foreground)]' : 'text-[var(--muted-foreground)]'}>
              {state === 'done' ? 'Done' : state === 'current' ? 'Now' : 'To do'}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function CurrentJob({ job, step }: { job: FloorJob; step: number }) {
  return (
    <Card>
      <CardHeader className="gap-y-[var(--space-4)]">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
          <p className={`[font-size:var(--text-h2)] text-[var(--muted-foreground)] ${code}`}>{job.code}</p>
          <p className="text-[var(--muted-foreground)]">
            {job.method}, due <span className="font-semibold text-[var(--foreground)]">{job.due}</span>
          </p>
        </div>
        <h2 className="ud-display">
          {job.client}, {job.title.toLowerCase()}
        </h2>
        <Stepper job={job} step={step} />
      </CardHeader>
      {/* Phone: the artwork beside what it goes on. Tablet: the artwork beside everything.
          Wide: the settings take a third column, so the queue stays in view. */}
      <CardContent className="grid grid-cols-[6rem_minmax(0,1fr)] gap-x-4 gap-y-6 md:grid-cols-[14rem_minmax(0,1fr)] md:grid-rows-[auto_auto_1fr] md:gap-x-6 xl:grid-cols-[14rem_minmax(0,1fr)_minmax(0,1fr)] xl:grid-rows-[auto_1fr]">
        {/* The decoration file stands here; the box keeps its room while it loads. */}
        <div className="grid aspect-square w-full place-items-center content-center gap-1 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-sunken)] p-2 text-center text-[var(--muted-foreground)] md:row-span-3 xl:row-span-2">
          <span className="[font-size:var(--text-h2)] font-semibold">Artwork</span>
          <span className={`max-w-full truncate max-md:hidden ${code}`}>{job.artwork}</span>
        </div>
        <div className="grid content-center gap-1 md:content-start">
          <p className="[font-size:var(--text-h2)] font-semibold">{job.garment}</p>
          <p className="[font-size:var(--text-h2)]">{job.placement}</p>
        </div>
        <div className="flex items-center gap-4 self-start max-md:col-span-2">
          <ProgressRing size={96} completed={job.done} total={job.qty} label={`${job.done} of ${job.qty} pressed`} />
          <p className="grid gap-1">
            <span className="[font-size:var(--text-h2)] font-semibold">Pressed</span>
            <span className="text-[var(--muted-foreground)]">
              {job.qty - job.done ? (
                <>
                  <span className={`font-semibold text-[var(--foreground)] ${num}`}>{job.qty - job.done}</span> to go
                </>
              ) : (
                'Every piece pressed'
              )}
            </span>
          </p>
        </div>
        <section aria-labelledby={`${job.code}-settings`} className="grid content-start gap-3 max-md:col-span-2 xl:col-start-3 xl:row-span-2 xl:row-start-1">
          <h3 id={`${job.code}-settings`} className="ud-h3">
            Press settings
          </h3>
          {/* Read from across the press: the values in the text colour, not muted. */}
          <DescriptionList className="[font-size:var(--text-h2)]">
            <div>
              <DescriptionTerm>Temperature</DescriptionTerm>
              <DescriptionDetails className={`text-[var(--foreground)] ${num}`}>{job.settings.temperature} °C</DescriptionDetails>
            </div>
            <div>
              <DescriptionTerm>Time</DescriptionTerm>
              <DescriptionDetails className={`text-[var(--foreground)] ${num}`}>{job.settings.time} s</DescriptionDetails>
            </div>
            <div>
              <DescriptionTerm>Pressure</DescriptionTerm>
              <DescriptionDetails className="text-[var(--foreground)]">{job.settings.pressure}</DescriptionDetails>
            </div>
            <div>
              <DescriptionTerm>Peel</DescriptionTerm>
              <DescriptionDetails className="text-[var(--foreground)]">{job.settings.peel}</DescriptionDetails>
            </div>
          </DescriptionList>
        </section>
      </CardContent>
    </Card>
  );
}

function NextUp({ jobs, later }: { jobs: FloorJob[]; later: number }) {
  return (
    <Card>
      <CardHeader className="flex-wrap items-baseline justify-between gap-x-4 flex-row">
        <CardTitle as="h2" className="text-[length:var(--text-h2)] leading-none">
          Next in queue
        </CardTitle>
        {later ? (
          <p className="text-[var(--muted-foreground)]">
            <span className={num}>{later}</span> more after these
          </p>
        ) : null}
      </CardHeader>
      {/* Large rows, read at a glance: the job, what it goes on, the count. Not clickable: the operator runs them in order.
          A list, not a table: no line between its rows (D-70), so each row starts on the card's own inset. */}
      <ol className="grid">
        {jobs.map((job) => (
          <li
            key={job.code}
            className="grid min-h-[var(--row-height,var(--touch-target-min))] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-[var(--surface-padding,1rem)] py-3"
          >
            {/* Phone: the state goes under the job, so the job keeps the width. From sm it sits under the count. */}
            <div className="grid min-w-0 gap-1 sm:row-span-2">
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className={`text-[var(--muted-foreground)] ${code}`}>{job.code}</span>
                <span className="[font-size:var(--text-h3)] font-semibold">
                  {job.client}, {job.title.toLowerCase()}
                </span>
              </p>
              <p className="text-[var(--muted-foreground)]">
                {job.garment}. {job.placement}. Due {job.due}.
              </p>
            </div>
            <p className="self-start whitespace-nowrap text-right">
              <span className={`[font-size:var(--text-h2)] font-semibold ${num}`}>{job.qty}</span> pcs
            </p>
            {/* The word carries the state; the tone reinforces it (ban 11). The tag, no dot (D-72). */}
            <StatusBadge tone={job.ready ? 'info' : 'neutral'} className={`justify-self-start sm:col-start-2 sm:justify-self-end ${floorBadge}`}>
              {job.ready ? 'Ready' : 'Waiting on patches'}
            </StatusBadge>
          </li>
        ))}
      </ol>
    </Card>
  );
}

export function OpsFloor() {
  const [queue, setQueue] = React.useState<FloorJob[]>(QUEUE);
  const [step, setStep] = React.useState(PRESS_STEP);
  const [pending, setPending] = React.useState(false);
  const [section, setSection] = React.useState(STATION);
  const [navOpen, setNavOpen] = React.useState(false);
  const [problemOpen, setProblemOpen] = React.useState(false);
  const [reason, setReason] = React.useState<string | null>(null);
  const [note, setNote] = React.useState('');
  const [missing, setMissing] = React.useState(false);
  const [sending, setSending] = React.useState(false);
  const [notice, setNotice] = React.useState<{ tone: 'success' | 'warning'; text: string } | null>(null);
  const paneRef = React.useRef<HTMLElement>(null);
  // The sticky action bar: the toasts sit above it, never over Step done (--toaster-inset-bottom).
  const barRef = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    const bar = barRef.current;
    const style = document.documentElement.style;
    if (!bar) return;
    const observer = new ResizeObserver(() => style.setProperty('--toaster-inset-bottom', `${bar.offsetHeight}px`));
    observer.observe(bar);
    return () => {
      observer.disconnect();
      style.removeProperty('--toaster-inset-bottom');
    };
  }, [queue.length > 0]);
  const noteId = React.useId();

  const job = queue[0];
  const next = queue.slice(1, 5);
  const later = Math.max(0, queue.length - 5);
  const last = step === STEPS.length - 1;

  // A step applies at once, then the toast offers Undo for 8s and Ctrl+Z puts the step back after
  // (W2-24; D-77, Kaleb, Q3: "Apply now, 8s Annuler toast"). The toast says what happened, so the
  // success notice it replaces is gone (slice 3, Δ-128); a problem report keeps its notice. The toast
  // comes from the pane, so it copies the floor's density and its buttons take the floor's targets.
  const stepDone = async () => {
    if (!job) return;
    const before = { queue, step };
    const putBack = () => {
      setQueue(before.queue);
      setStep(before.step);
    };
    setPending(true);
    await wait(PENDING_MS);
    if (last) {
      const rest = queue.slice(1);
      setQueue(rest);
      setStep(0);
      toast.undo(`${job.code} done and packed`, putBack, { description: rest.length ? `${rest[0].code} is up next.` : 'The queue is clear.', from: paneRef.current });
      paneRef.current?.scrollTo({ top: 0 });
    } else {
      // Pressing ends with every piece pressed.
      if (step === PRESS_STEP) setQueue((prev) => [{ ...prev[0], done: prev[0].qty }, ...prev.slice(1)]);
      setStep(step + 1);
      toast.undo(`${STEPS[step]} done on ${job.code}`, putBack, { description: `Now: ${STEPS[step + 1]}.`, from: paneRef.current });
    }
    setPending(false);
  };

  const openProblem = (open: boolean) => {
    if (sending) return;
    if (open) {
      setReason(null);
      setNote('');
      setMissing(false);
    }
    setProblemOpen(open);
  };

  const sendProblem = async () => {
    if (!job) return;
    if (!reason) {
      setMissing(true);
      return;
    }
    setSending(true);
    await wait(PENDING_MS);
    const label = REASONS.find((r) => r.value === reason)?.label ?? '';
    setNotice({ tone: 'warning', text: `Problem reported on ${job.code}: ${label}. A lead is coming to ${STATION}.` });
    setSending(false);
    setProblemOpen(false);
  };

  return (
    <div className={frame}>
      <AppShell data-density="floor" className={shellFit}>
        <AppShellSidebar className="md:max-lg:hidden">
          <div className="flex min-h-[var(--toolbar-height,var(--control-height))] items-center border-b border-[var(--sidebar-border)] px-[var(--toolbar-padding-x,1rem)]">
            <Lockup className="h-6" />
          </div>
          <Nav current={section} onNavigate={setSection} />
        </AppShellSidebar>

        <AppShellToolbar>
          <Sheet open={navOpen} onOpenChange={setNavOpen}>
            <SheetTrigger asChild>
              <IconButton variant="ghost" className="lg:hidden" icon={<Menu className="size-5" aria-hidden="true" />} label="Menu" />
            </SheetTrigger>
            <SheetContent side="left" data-density="floor" className="w-[min(20rem,85vw)] bg-[var(--sidebar)] text-[var(--sidebar-foreground)]">
              <SheetHeader>
                <SheetTitle>
                  <Lockup className="h-6" />
                </SheetTitle>
                <SheetDescription className="sr-only">Shop stations</SheetDescription>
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
          <h1 className="ud-h1 mr-auto">{STATION}</h1>
          <p className="whitespace-nowrap text-[var(--muted-foreground)]">
            <span className={`font-semibold text-[var(--foreground)] ${num}`}>{queue.length}</span> {queue.length === 1 ? 'job' : 'jobs'} today
          </p>
        </AppShellToolbar>

        <AppShellPanes>
          <AppShellPane ref={paneRef} aria-label="Current job" className="flex flex-col">
            <div className="mx-auto grid w-full max-w-[var(--content-max,none)] flex-1 content-start gap-4 p-[var(--surface-padding,1rem)]">
              {notice ? (
                <Alert tone={notice.tone} live className="flex items-start justify-between gap-4">
                  <AlertDescription>{notice.text}</AlertDescription>
                  <Button variant="ghost" size="compact" className="-my-2 shrink-0" onClick={() => setNotice(null)}>
                    Dismiss
                  </Button>
                </Alert>
              ) : null}
              {job ? (
                <>
                  <CurrentJob job={job} step={step} />
                  {next.length ? <NextUp jobs={next} later={later} /> : null}
                </>
              ) : (
                <EmptyState title="The queue is clear" description={`No more jobs on ${STATION} today.`} />
              )}
            </div>

            {job ? (
              // Sticky at the foot of the screen, clear of the home indicator on a tablet or phone.
              <div ref={barRef} className="sticky bottom-0 z-[1] border-t border-[var(--border)] bg-[var(--card)] px-[var(--surface-padding,1rem)] pb-[max(var(--space-3),var(--safe-area-bottom))] pt-3">
                <div className="mx-auto grid w-full max-w-[var(--content-max,none)] grid-cols-2 gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                  {/* A short phone task: the Drawer (W2-22, D-80). A swipe down, Escape or the backdrop
                      closes it, except while the report sends. */}
                  <Drawer open={problemOpen} onOpenChange={(open) => openProblem(open)}>
                    <DrawerTrigger render={<Button variant="secondary" className="[font-size:var(--text-h3)]" />}>
                      Report a problem
                    </DrawerTrigger>
                    <DrawerContent data-density="floor" data-testid="problem-drawer" className="[font-size:var(--text-body)]">
                      <DrawerHeader>
                        <DrawerTitle>Report a problem</DrawerTitle>
                        <DrawerDescription>A lead gets it at once, with job {job.code}.</DrawerDescription>
                      </DrawerHeader>
                      <Field>
                        <ChoiceGroup
                          variant="rows"
                          aria-label="What went wrong"
                          choices={REASONS}
                          value={reason}
                          disabled={sending}
                          onValueChange={(value) => {
                            setReason(value);
                            setMissing(false);
                          }}
                        />
                        {missing ? <FieldError>Choose what went wrong.</FieldError> : null}
                      </Field>
                      <Field>
                        <FieldLabel htmlFor={noteId}>Note for the lead (optional)</FieldLabel>
                        <Textarea id={noteId} rows={2} value={note} disabled={sending} onChange={(event) => setNote(event.target.value)} />
                      </Field>
                      <DrawerFooter>
                        <Button variant="secondary" disabled={sending} onClick={() => openProblem(false)}>
                          Cancel
                        </Button>
                        {/* The drawer's own accent: sending the report commits it. */}
                        <Button pending={sending} onClick={sendProblem}>
                          Send report
                        </Button>
                      </DrawerFooter>
                    </DrawerContent>
                  </Drawer>
                  {/* The one accent on this screen: it commits the step. */}
                  <Button pending={pending} onClick={stepDone} className="[font-size:var(--text-h3)] font-semibold">
                    {last ? 'Job done' : 'Step done'}
                  </Button>
                </div>
              </div>
            ) : null}
          </AppShellPane>
        </AppShellPanes>
      </AppShell>

    </div>
  );
}
