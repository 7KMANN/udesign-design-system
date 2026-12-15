import { useEffect, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge as RegistryBadge } from '@/components/ui/badge';
import { Button as RegistryButton } from '@/components/ui/button';
import { Card as RegistryCard, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ChoiceGroup } from '@/components/ui/choice-group';
import { Gallery } from '@/components/ui/gallery';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import { MetricCard } from '@/components/ui/metric-card';
import { NativeSelect } from '@/components/ui/native-select';
import { Moment } from '@/components/ui/moment';
import { ProgressRing } from '@/components/ui/progress-ring';
import { ResponsiveCollection } from '@/components/ui/responsive-collection';
import { RollingConsistencyChip } from '@/components/ui/rolling-consistency-chip';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Slider } from '@/components/ui/slider';
import { StatusBadge } from '@/components/ui/status-badge';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { COMPONENT_NAMES } from '../workbench';
import { WorkbenchLinks } from '../workbench/example-kit';

// Each section links to the workbench page of every component it samples (ECH-527, workbench plan
// step 3): the page holds the examples, the matrix and the rules. A link shows once its page exists.
const Pages = ({ names }: { names: readonly string[] }) => <WorkbenchLinks names={names} available={COMPONENT_NAMES} />;

const TONES = [
  ['neutral', 'Neutral'],
  ['info', 'Info'],
  ['success', 'Success'],
  ['warning', 'Warning'],
  ['danger', 'Danger'],
  ['progress', 'Progress'],
  ['brand', 'Brand'],
] as const;
const ENTITIES = [1, 2, 3, 4] as const;

const SURFACES = [
  ['Raised', '--surface-raised'],
  ['Sunken', '--surface-sunken'],
  ['Overlay', '--surface-overlay'],
  ['Console', '--surface-console'],
] as const;

function useReducedMotionPreference() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

function MomentDemo({ intensity }: { intensity: 1 | 2 }) {
  const [active, setActive] = useState(false);
  return (
    <div className="flex items-center gap-3">
      <RegistryButton
        variant="outline"
        onClick={() => {
          setActive(false);
          // Re-trigger on the next frame so a repeated click restarts the
          // transition instead of being a no-op (active was already true).
          requestAnimationFrame(() => setActive(true));
        }}
      >
        Fire intensity {intensity}
      </RegistryButton>
      <Moment intensity={intensity} active={active}>
        <RegistryBadge tone={intensity === 2 ? 'success' : 'progress'} variant={intensity === 2 ? 'solid' : 'subtle'}>
          {intensity === 2 ? 'Loop closed' : 'Stage advanced'}
        </RegistryBadge>
      </Moment>
    </div>
  );
}

const SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];
const COLOURS = [
  // design-ok: product colours, the swatches' own data.
  { value: 'bone', label: 'Bone', swatch: '#e8dfcf' },
  // design-ok: product colour.
  { value: 'pigment-black', label: 'Pigment Black', swatch: '#2b2b2b' },
  // design-ok: product colour.
  { value: 'navy', label: 'Navy', swatch: '#1f2a44', disabled: true },
];

// One choice shown as buttons: sizes in explicit columns, the note under the group naming what the
// buttons do not carry, and colours as swatches. Arrow keys move and choose inside each group.
function ChoicesDemo() {
  const [size, setSize] = useState<string | null>('M');
  const [colour, setColour] = useState<string | null>('bone');
  const [option, setOption] = useState<string | null>('front');
  return (
    <div className="grid gap-6">
      <div className="grid gap-2">
        <p id="demo-size" className="text-sm font-medium">Size</p>
        <ChoiceGroup
          aria-labelledby="demo-size"
          value={size}
          onValueChange={setSize}
          choices={SIZES.map((s) => ({ value: s, label: s, disabled: s === '3XL' }))}
          note="2XL: +$2. Not available in Bone: 3XL."
        />
      </div>
      <div className="grid gap-2">
        <p id="demo-colour" className="text-sm font-medium">Colour</p>
        <ChoiceGroup aria-labelledby="demo-colour" variant="swatch" value={colour} onValueChange={setColour} choices={COLOURS} />
      </div>
      <div className="grid gap-2">
        <p id="demo-option" className="text-sm font-medium">Embroidery</p>
        <ChoiceGroup
          aria-labelledby="demo-option"
          variant="rows"
          value={option}
          onValueChange={setOption}
          choices={[
            { value: 'both', label: 'Front and back', detail: '$79' },
            { value: 'front', label: 'Front only', detail: '$53' },
            { value: 'back', label: 'Back only', detail: '$59', disabled: true },
          ]}
        />
      </div>
    </div>
  );
}

// While its action runs, the dialog cannot close: closeDisabled holds the X, and
// onOpenChange ignores Escape and a press outside. The caller owns that decision.
function HeldDialogDemo() {
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const send = () => {
    setSending(true);
    window.setTimeout(() => {
      setSending(false);
      setOpen(false);
    }, 1500);
  };
  return (
    <Dialog open={open} onOpenChange={(next) => { if (!sending) setOpen(next); }}>
      <DialogTrigger asChild><RegistryButton variant="outline">Open held dialog</RegistryButton></DialogTrigger>
      <DialogContent closeLabel="Close order" closeDisabled={sending}>
        <DialogHeader>
          <DialogTitle>Send the order</DialogTitle>
          <DialogDescription asChild>
            <div className="grid gap-3">
              <p>While it sends, the close button, Escape and a press outside wait.</p>
              {/* Only the title row leaves room for the X, so a block here runs out to the footer's edge. */}
              <Alert tone="warning">
                <AlertTitle>Review before sending</AlertTitle>
                <AlertDescription>A block in the description lines up with the buttons below.</AlertDescription>
              </Alert>
            </div>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <RegistryButton variant="secondary" disabled={sending} onClick={() => setOpen(false)}>Cancel</RegistryButton>
          {/* The dialog's one accent: it commits the work. */}
          <RegistryButton pending={sending} onClick={send}>Send the order</RegistryButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function KitchenSink() {
  const reducedMotion = useReducedMotionPreference();
  return (
    <div className="preview-page">
      <header className="preview-heading">
        <div>
          <p className="preview-kicker">UDesign</p>
          <h1>Semantic system matrix</h1>
        </div>
        <p>Every sample changes across theme and design profile without changing component code.</p>
      </header>

      <section className="preview-section" aria-labelledby="surface-heading">
        <div className="section-heading">
          <div>
            <p className="section-index">Foundation</p>
            <h2 id="surface-heading">Intentional surfaces</h2>
          </div>
          <p>Surface names describe placement, not a fixed color.</p>
        </div>
        <div className="surface-grid">
          {SURFACES.map(([label, variable]) => (
            <div key={label} className={`surface-sample surface-sample--${label.toLowerCase()}`}>
              <strong>{label}</strong>
              <code>{variable}</code>
            </div>
          ))}
        </div>
      </section>

      <section className="preview-section" aria-labelledby="tone-heading">
        <div className="section-heading">
          <div>
            <p className="section-index">Status</p>
            <h2 id="tone-heading">Complete tone families</h2>
          </div>
          <p>Labels and markers preserve meaning without color perception.</p>
        </div>
        <Pages names={['badge', 'status-badge', 'alert']} />
        {/* Each tone as it ships (W2-35, Δ-117): the tag (A, the default), the icon and word (B), the
            solid tag, and the Alert on the tone's tint with its fixed icon. */}
        <div className="tone-grid">
          {TONES.map(([tone, label]) => (
            <RegistryCard key={tone}>
              <CardContent className="grid content-start gap-3 p-[var(--space-4)]">
                <div className="flex flex-wrap items-center gap-2">
                  <RegistryBadge tone={tone}>{label}</RegistryBadge>
                  <RegistryBadge tone={tone} variant="icon">{label}</RegistryBadge>
                  <RegistryBadge tone={tone} variant="solid">Solid</RegistryBadge>
                </div>
                <Alert tone={tone} icon>
                  <AlertTitle>{label} surface</AlertTitle>
                  <AlertDescription>Foreground, surface, and border remain paired.</AlertDescription>
                </Alert>
              </CardContent>
            </RegistryCard>
          ))}
        </div>
      </section>

      <section className="preview-section" aria-labelledby="entity-heading">
        <div className="section-heading">
          <div>
            <p className="section-index">Records</p>
            <h2 id="entity-heading">Entity distinction</h2>
          </div>
          <p>Each family combines a number, label, boundary, and semantic color.</p>
        </div>
        <div className="entity-grid">
          {ENTITIES.map((entity) => (
            <div key={entity} className={`entity-chip entity-${entity}`}>
              <span aria-hidden="true">{entity}</span>
              <strong>Entity family {entity}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="preview-section" aria-labelledby="registry-heading" data-testid="registry-showcase">
        <div className="section-heading">
          <div>
            <p className="section-index">Source registry</p>
            <h2 id="registry-heading">Every shipped component</h2>
          </div>
          <p>These examples import the same source used to build the public registry.</p>
        </div>
        <Pages names={['avatar', 'description-list', 'lockup', 'spinner', 'skeleton', 'pressable', 'task-check', 'page-canvas', 'app-shell', 'record-layout', 'property-list', 'editable-text', 'timeline', 'steps', 'disclosure']} />

        <div className="grid gap-4 md:grid-cols-2">
          <RegistryCard>
            <CardHeader>
              <CardTitle>Actions and status</CardTitle>
              <CardDescription>Button (pending included), IconButton, Badge, StatusBadge, Tooltip, Alert, and Card.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <RegistryButton>Primary action</RegistryButton>
                <RegistryButton variant="outline" aria-pressed="true">Pressed action</RegistryButton>
                {/* Pending keeps the label as the accessible name: no aria-label needed. */}
                <RegistryButton variant="secondary" pending>Save draft</RegistryButton>
                <IconButton icon={<span aria-hidden="true">+</span>} label="Add item" />
                <RegistryBadge tone="info">Information</RegistryBadge>
                <StatusBadge busy tone="progress">Loading</StatusBadge>
              </div>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild><RegistryButton variant="secondary">Focus for help</RegistryButton></TooltipTrigger>
                  <TooltipContent>Tooltip content uses semantic popover roles.</TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <Alert tone="warning">
                <AlertTitle>Review required</AlertTitle>
                <AlertDescription>The alert keeps text and color meaning paired.</AlertDescription>
              </Alert>
              {/* A badge holds one line; asked to wrap, a long label stays inside a narrow card (ban 29). */}
              <div data-testid="narrow-card" className="w-40 rounded-[var(--radius)] border border-[var(--border)] p-3">
                <RegistryBadge tone="info" wrap>Embroidered with each player&apos;s name</RegistryBadge>
              </div>
              <Pages names={['button', 'icon-button', 'copy-button', 'badge', 'status-badge', 'tooltip', 'alert', 'card']} />
            </CardContent>
          </RegistryCard>

          <RegistryCard>
            <CardHeader>
              <CardTitle>Fields and controls</CardTitle>
              <CardDescription>Field, Input, Textarea, Select, NativeSelect, Checkbox, Switch, and Slider. The name field shows the invalid state.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <Field>
                <FieldLabel htmlFor="registry-name">Display name</FieldLabel>
                <Input id="registry-name" aria-describedby="registry-name-help registry-name-error" aria-invalid="true" defaultValue="Sample record" />
                <FieldDescription id="registry-name-help">Use a recognizable name.</FieldDescription>
                <FieldError id="registry-name-error">Example connected error message.</FieldError>
              </Field>
              <Textarea aria-label="Notes" placeholder="Add notes" />
              <Select defaultValue="active">
                <SelectTrigger aria-label="Record state"><SelectValue placeholder="Choose a state" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="paused">Paused</SelectItem>
                </SelectContent>
              </Select>
              {/* The platform's own select, dressed as the trigger above: for long lists, dense grids and phones. */}
              <NativeSelect aria-label="Record owner" defaultValue="operations">
                <option value="operations">Operations</option>
                <option value="sales">Sales</option>
                <option value="studio">Studio</option>
              </NativeSelect>
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2"><Checkbox defaultChecked /> Include archived</label>
                <label className="flex items-center gap-2"><Switch defaultChecked /> Live updates</label>
              </div>
              <Slider aria-label="Match threshold" defaultValue={[40]} />
              <Slider aria-label="Match threshold (disabled)" defaultValue={[60]} disabled />
              <Pages names={['field', 'input', 'textarea', 'select', 'native-select', 'checkbox', 'switch', 'slider']} />
            </CardContent>
          </RegistryCard>

          <RegistryCard>
            <CardHeader>
              <CardTitle>Choices</CardTitle>
              <CardDescription>ChoiceGroup: one choice shown as buttons, in explicit columns, with a note under the group; as swatches; and as rows, each with its price at the end. A choice that cannot be had says so in words.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <ChoicesDemo />
              <Pages names={['choice-group']} />
            </CardContent>
          </RegistryCard>

          <RegistryCard>
            <CardHeader>
              <CardTitle>Photos</CardTitle>
              <CardDescription>Gallery: swipe, arrows on a mouse, thumbnails named by their view. The arrow keys move it while it has the focus or the pointer.</CardDescription>
            </CardHeader>
            <CardContent>
              <Gallery
                sizes="(min-width: 768px) 30rem, 100vw"
                photos={[1, 2, 3].map((n, i) => ({
                  src: `gallery/photo-${n}.svg?w=640`,
                  srcSet: [160, 640, 1200].map((w) => `gallery/photo-${n}.svg?w=${w} ${w}w`).join(', '),
                  thumb: `gallery/photo-${n}.svg?w=160`,
                  alt: `${['Front', 'Back', 'Detail'][i]}, sample tee, natural`,
                  label: ['Front', 'Back', 'Detail'][i],
                }))}
              />
              <Pages names={['gallery']} />
            </CardContent>
          </RegistryCard>

          <RegistryCard>
            <CardHeader>
              <CardTitle>Overlays and navigation</CardTitle>
              <CardDescription>Dialog, Sheet, and Tabs preserve keyboard behavior and localized close labels. A dialog can hold its close button while its action runs.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="flex flex-wrap gap-2">
                <Dialog>
                  <DialogTrigger asChild><RegistryButton variant="outline">Open dialog</RegistryButton></DialogTrigger>
                  <DialogContent closeLabel="Close dialog">
                    <DialogTitle>Mobile-safe dialog</DialogTitle>
                    <DialogDescription>Width, viewport height, focus, and close controls follow the shared contract.</DialogDescription>
                  </DialogContent>
                </Dialog>
                <HeldDialogDemo />
                <Sheet>
                  <SheetTrigger asChild><RegistryButton variant="outline">Open sheet</RegistryButton></SheetTrigger>
                  <SheetContent closeLabel="Close sheet">
                    <SheetTitle>Responsive sheet</SheetTitle>
                    <SheetDescription>The panel is full width on mobile and bounded on larger screens.</SheetDescription>
                  </SheetContent>
                </Sheet>
              </div>
              <Tabs defaultValue="overview">
                <TabsList>
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="activity">Activity</TabsTrigger>
                </TabsList>
                <TabsContent value="overview">Overview content</TabsContent>
                <TabsContent value="activity">Activity content</TabsContent>
              </Tabs>
              <Pages names={['dialog', 'sheet', 'tabs']} />
            </CardContent>
          </RegistryCard>

          <div className="grid gap-4">
            <MetricCard label="Conversion" value="12.4%" tone="positive" change="+1.8 points" detail="the tone, sign and arrow sit on the change" />
            <EmptyState
              title="No matching records"
              description="EmptyState keeps recovery guidance beside the empty result."
              action={<RegistryButton variant="secondary">Reset filters</RegistryButton>}
            />
            <Pages names={['metric-card', 'empty-state']} />
          </div>
        </div>

        <ResponsiveCollection
          desktop={(
            <Table scrollLabel="Registry collection example">
              <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>State</TableHead></TableRow></TableHeader>
              <TableBody><TableRow><TableCell>Source-owned component</TableCell><TableCell>Ready</TableCell></TableRow></TableBody>
            </Table>
          )}
          mobile={<RegistryCard><CardContent className="p-4"><strong>Source-owned component</strong><p>Ready</p></CardContent></RegistryCard>}
        />
        <Pages names={['responsive-collection', 'table']} />
      </section>

      <section className="preview-section" aria-labelledby="motion-heading" data-testid="motion-showcase">
        <div className="section-heading">
          <div>
            <p className="section-index">Motion</p>
            <h2 id="motion-heading">Intensity 1 and 2, capped structurally</h2>
          </div>
          <p>
            This browser&apos;s <code>prefers-reduced-motion</code> currently reads{' '}
            <strong>{reducedMotion ? 'reduce' : 'no preference'}</strong> - toggle it in your OS or
            browser settings and reload to see the baked-in reduced-motion path live. There is no
            in-app override: that preference is read-only here, the same as it is for any consumer.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <RegistryCard>
            <CardHeader>
              <CardTitle>Progress ring</CardTitle>
              <CardDescription>Truthful completion of a bounded set - never color or arc angle alone.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-6">
              <ProgressRing completed={3} total={5} label="3 of 5 closed" />
              <ProgressRing completed={7} total={7} label="7 of 7 closed" />
              <ProgressRing completed={0} total={4} label="0 of 4 closed" />
              <Pages names={['progress-ring']} />
            </CardContent>
          </RegistryCard>

          <RegistryCard>
            <CardHeader>
              <CardTitle>Rolling consistency chip</CardTitle>
              <CardDescription>A trailing-window count. Never a streak - tone never varies with the count.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-3">
              <RollingConsistencyChip count={4} window={7} />
              <RollingConsistencyChip count={0} window={7} />
              <RollingConsistencyChip count={7} window={7} />
              <Pages names={['rolling-consistency-chip']} />
            </CardContent>
          </RegistryCard>

          <RegistryCard className="md:col-span-2">
            <CardHeader>
              <CardTitle>Moment</CardTitle>
              <CardDescription>
                Bounded, in-place reaction, gated behind <code>data-game=&quot;on&quot;</code>. No portal, no
                overlay, no sound - the badge text is the actual signal; the wrapper only adds emphasis.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-6">
              <MomentDemo intensity={1} />
              <MomentDemo intensity={2} />
              <Pages names={['moment']} />
            </CardContent>
          </RegistryCard>
        </div>
      </section>

      <section className="preview-section" aria-labelledby="action-heading">
        <div className="section-heading">
          <div>
            <p className="section-index">Interaction</p>
            <h2 id="action-heading">Focus, selection, and disabled state</h2>
          </div>
          <p>Use Tab to inspect the focus indicator in all four profile combinations.</p>
        </div>
        <div className="action-row">
          <RegistryButton variant="secondary">Compare profiles</RegistryButton>
          <RegistryButton variant="outline">Open details</RegistryButton>
          <RegistryButton variant="ghost">Show history</RegistryButton>
          <RegistryButton variant="secondary" disabled>Unavailable</RegistryButton>
          <IconButton variant="outline" icon={<span aria-hidden="true">+</span>} label="Add a row" />
        </div>
        <div className="selection-row" role="group" aria-label="Selection example">
          <button type="button" aria-pressed="false">Not selected</button>
          <button type="button" aria-pressed="true">Selected</button>
          <span>Minimum target: <code>--touch-target-min</code></span>
        </div>
      </section>

      <section className="preview-section" aria-labelledby="responsive-heading">
        <div className="section-heading">
          <div>
            <p className="section-index">Mobile contract</p>
            <h2 id="responsive-heading">Responsive constraints</h2>
          </div>
          <p>Switch the preview to 375px and confirm that controls remain reachable.</p>
        </div>
        <ul className="responsive-token-list" aria-label="Mobile tokens">
          <li><code>--control-height</code></li>
          <li><code>--content-gutter-mobile</code></li>
          <li><code>--dialog-inline-size-mobile</code></li>
          <li><code>--dialog-block-size-max</code></li>
          <li><code>--safe-area-bottom</code></li>
        </ul>
      </section>
    </div>
  );
}
