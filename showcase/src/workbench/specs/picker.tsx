import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Picker, type PickerGroup, type PickerOption } from '@/components/ui/picker';
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { examplePage, FramedExample, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

const keep = () => undefined;

// A status dot: 8px, in the status's tone ink, beside its name (never colour alone).
const DOT = {
  neutral: 'bg-[var(--tone-neutral-foreground)]',
  info: 'bg-[var(--tone-info-foreground)]',
  warning: 'bg-[var(--tone-warning-foreground)]',
  danger: 'bg-[var(--tone-danger-foreground)]',
  success: 'bg-[var(--tone-success-foreground)]',
} as const;
const Dot = ({ tone }: { tone: keyof typeof DOT }) => <span className={`size-2 rounded-full ${DOT[tone]}`} />;

const STATUS: PickerOption[] = [
  { value: 'waiting', label: 'Waiting for blanks', icon: <Dot tone="neutral" /> },
  { value: 'ready', label: 'Ready', icon: <Dot tone="info" /> },
  { value: 'production', label: 'In production', icon: <Dot tone="warning" /> },
  { value: 'hold', label: 'On hold', icon: <Dot tone="danger" /> },
  { value: 'done', label: 'Done', icon: <Dot tone="success" /> },
];

const Initial = ({ name }: { name: string }) => (
  <span className="flex size-4 items-center justify-center rounded-full bg-[var(--muted)] text-[0.625rem] font-medium leading-none text-[var(--foreground)]">{name[0]}</span>
);
const person = (name: string, keywords?: string[]): PickerOption => ({ value: name, label: name, icon: <Initial name={name} />, keywords });
const OWNERS: PickerGroup[] = [
  { label: 'Embroidery', options: [person('Théo'), person('Rosalie')] },
  { label: 'DTF and packing', options: [person('Samuel'), person('Maya', ['me'])] },
];

// Δ-271 (proposed): options told apart by a second line, with a figure at their end.
const SHIPPING: PickerOption[] = [
  { value: 'purolator', label: 'Purolator Ground', description: 'Door to door, signed for', detail: '$18.40' },
  { value: 'canada-post', label: 'Canada Post Expedited', description: 'To the nearest post office', detail: '$14.95' },
  { value: 'courier', label: 'Local courier', detail: '$9.00' },
  { value: 'pickup', label: 'Pickup at the shop', description: 'Granby, Monday to Friday, 8 to 5', detail: '$0.00' },
];
const COLOURS: PickerOption[] = ['Navy', 'Black', 'Heather grey', 'Forest', 'Maroon', 'White'].map((label) => ({ value: label.toLowerCase(), label }));

/** A live picker: one choice, applied at once. */
function One({ trigger = 'field', disabled = false }: { trigger?: 'chip' | 'ghost' | 'field'; disabled?: boolean }) {
  const [value, setValue] = useState<string | null>('ready');
  return <Picker label="Status" trigger={trigger} items={STATUS} value={value} onValueChange={setValue} disabled={disabled} className={trigger === 'field' ? 'w-56' : trigger === 'ghost' ? 'w-56' : undefined} />;
}

/** A live picker with several choices and the count in its chip. */
function Several({ open, search, disabled = false }: { open?: boolean; search?: string; disabled?: boolean }) {
  const [value, setValue] = useState<string[]>(['ready', 'production', 'hold']);
  return (
    <Picker
      label="Status"
      trigger="chip"
      multiple
      items={STATUS}
      value={value}
      onValueChange={setValue}
      disabled={disabled}
      open={open}
      onOpenChange={open ? keep : undefined}
      search={search}
    />
  );
}

/** A picker whose save the page refuses: the value goes back where you can see it. */
function Refused() {
  const [value, setValue] = useState<string | null>('Théo');
  return (
    <Picker
      label="Owner"
      trigger="chip"
      items={OWNERS}
      value={value}
      onValueChange={(next) =>
        new Promise((_, reject) => {
          setValue(next);
          window.setTimeout(() => {
            setValue('Théo');
            reject(new Error('refused'));
          }, 600);
        })
      }
    />
  );
}

/** Held open in a frame. */
function OpenPicker({
  items = STATUS,
  label = 'Status',
  value = 'ready',
  search,
  loading,
  onCreate,
  mixed,
  trigger = 'field',
}: {
  items?: PickerOption[] | PickerGroup[];
  label?: string;
  value?: string | null;
  search?: string;
  loading?: boolean;
  onCreate?: (search: string) => void;
  mixed?: string[];
  trigger?: 'chip' | 'ghost' | 'field';
}) {
  return (
    <Picker
      label={label}
      trigger={trigger}
      items={items}
      value={value}
      open
      onOpenChange={keep}
      search={search}
      loading={loading}
      onCreate={onCreate}
      mixed={mixed}
      className={trigger === 'chip' ? undefined : 'w-56'}
    />
  );
}

const Behind = ({ children }: { children: string }) => (
  <div className="wbx-stage-page">
    <h1 className="ud-h2">Job UD-1042</h1>
    <p className="text-[var(--muted-foreground)]">The page under the backdrop.</p>
    <Button variant="outline">{children}</Button>
  </div>
);

const Stage = ({ children, note }: { children: React.ReactNode; note?: string }) => (
  <div className="wbx-stage-page">
    {children}
    {note ? <Note>{note}</Note> : null}
  </div>
);

export default examplePage({
  name: 'picker',
  title: 'Picker',
  group: 'Fields',
  useWhen:
    'A value picked from a list, in a row, a cell, a peek or a toolbar: a status, an owner, a filter. The search is inside the popup. One choice closes on the pick; several stay open and the trigger shows the count. Every pick applies at once and never confirms. For a field in a form that types to find its value, use Combobox; for a few short options read at a glance, ChoiceGroup.',
  source: 'registry/new-york/ui/picker.tsx',
  rules: [
    'D-79 (proposed), DESIGN.md "Menus and pickers": triggers chip (row, cell, toolbar), ghost (a peek, full width) and field; panel 240 to 320 wide, the search on top, options at --control-height',
    'Q3, "Apply now, 8s Annuler toast (Recommended)": it applies at once and never confirms; a refused change goes back visibly',
    'D-79 (proposed): chosen options first when it opens, never moved while it is open; a create row only with onCreate',
    'Q2, "Title opens, controls work (Recommended)": a press on the trigger or an option never opens the row around it',
    'D-85 (proposed): modal; its backdrop takes the closing press',
    'D-80 (proposed): below 768px it opens on the bottom edge; opened by touch, the search waits for a tap so the keyboard does not cover the list',
    'Rule 3: loading keeps the options; the spinner waits --motion-delay-indicator',
    'Δ-271 (proposed): an option may carry a quiet second line (its description, 48 high, as a menu item) and a detail at its end in tabular figures, read in its name',
    'Plan 3.5: the focus starts in the search; Up and Down wrap; Home, End; Enter picks; Space types a space; Esc closes and returns the focus',
  ],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notApplicable: (example, state) =>
    example.startsWith('Trigger') ? null : state === 'rest' ? null : 'An open picker is drawn in a frame, a refused change is tried live; the triggers\' states are the first rows.',
  examples: [
    { name: 'Trigger, field', render: (cell) => <One trigger="field" disabled={cell.state === 'disabled'} /> },
    { name: 'Trigger, chip', render: (cell) => <One trigger="chip" disabled={cell.state === 'disabled'} /> },
    { name: 'Trigger, ghost', render: (cell) => <One trigger="ghost" disabled={cell.state === 'disabled'} /> },
    { name: 'Trigger, several chosen', render: (cell) => <Several disabled={cell.state === 'disabled'} /> },
    {
      name: 'A refused change',
      render: () => (
        <>
          <Refused />
          <Note>Pick another owner: the page refuses it after 600ms, the value goes back to Théo and the trigger shows the alert mark.</Note>
        </>
      ),
    },
    {
      name: 'Open, one choice',
      render: () => (
        <FramedExample component="picker" example="Open, one choice" title="Picker, open with one choice" width={1024} height="24rem">
          <Stage>
            <OpenPicker />
          </Stage>
        </FramedExample>
      ),
    },
    {
      name: 'Open, several chosen first',
      render: () => (
        <FramedExample component="picker" example="Open, several chosen first" title="Picker, open with three choices first" width={1024} height="24rem">
          <Stage note="The chosen options come first when it opens, and stay where they are while it is open.">
            <Several open />
          </Stage>
        </FramedExample>
      ),
    },
    {
      name: 'Open, groups',
      render: () => (
        <FramedExample component="picker" example="Open, groups" title="Picker, open with groups" width={1024} height="24rem">
          <Stage>
            <OpenPicker items={OWNERS} label="Owner" value="Samuel" trigger="chip" />
          </Stage>
        </FramedExample>
      ),
    },
    {
      name: 'Open, mixed on ticked rows',
      render: () => (
        <FramedExample component="picker" example="Open, mixed on ticked rows" title="Picker, open for three ticked rows" width={1024} height="24rem">
          <Stage note="Three ticked rows: two are Ready, one In production. Both show the indeterminate mark; a pick sets all three.">
            <OpenPicker value={null} mixed={['ready', 'production']} trigger="chip" />
          </Stage>
        </FramedExample>
      ),
    },
    {
      name: 'Open, nothing found',
      render: () => (
        <FramedExample component="picker" example="Open, nothing found" title="Picker, open with no result" width={1024} height="16rem">
          <Stage>
            <OpenPicker search="Shipped" />
          </Stage>
        </FramedExample>
      ),
    },
    {
      name: 'Open, create row',
      render: () => (
        <FramedExample component="picker" example="Open, create row" title="Picker, open with the create row" width={1024} height="16rem">
          <Stage note="Only where the page can create: onCreate turns the row on.">
            <OpenPicker items={COLOURS} label="Colour" value="navy" search="Royal blue" onCreate={keep} />
          </Stage>
        </FramedExample>
      ),
    },
    {
      name: 'Open, a second line and a detail',
      render: () => (
        <FramedExample component="picker" example="Open, a second line and a detail" title="Picker, open with options that carry a second line and a price" width={1024} height="24rem">
          <Stage note="The second line describes the option and grows it to 48; the price is read in its name. An option with neither stays one line.">
            <OpenPicker items={SHIPPING} label="Shipping" value="purolator" />
          </Stage>
        </FramedExample>
      ),
    },
    {
      name: 'Open, loading',
      render: () => (
        <FramedExample component="picker" example="Open, loading" title="Picker, open while its options load" width={1024} height="24rem">
          <Stage note="The options stay while more load; the spinner shows after --motion-delay-indicator.">
            <OpenPicker loading search="" />
          </Stage>
        </FramedExample>
      ),
    },
    {
      name: 'Open, a card in the panel',
      render: () => (
        <FramedExample component="picker" example="Open, a card in the panel" title="Picker, open from a card in the work panel" width={1024} height="26rem">
          <div data-slot="app-shell-panes" className="min-h-svh bg-[var(--shell-panel,var(--background))] p-6">
            <Card className="max-w-sm">
              <CardHeader>
                <CardTitle>Caps, navy</CardTitle>
              </CardHeader>
              <CardContent>
                <OpenPicker items={OWNERS} label="Owner" value="Théo" trigger="ghost" />
              </CardContent>
            </Card>
          </div>
        </FramedExample>
      ),
    },
    {
      name: 'Open, inside a dialog',
      render: () => (
        <FramedExample component="picker" example="Open, inside a dialog" title="Picker, open inside an open dialog" width={1024} height="32rem">
          <Behind>Open dialog</Behind>
          <Dialog open onOpenChange={keep}>
            <DialogContent closeLabel="Close dialog" initialFocus={false}>
              <DialogHeader>
                <DialogTitle>Reassign the job</DialogTitle>
                <DialogDescription>The picker portals into the dialog and shows past its edge, unclipped.</DialogDescription>
              </DialogHeader>
              <OpenPicker items={OWNERS} label="Owner" value="Rosalie" />
            </DialogContent>
          </Dialog>
        </FramedExample>
      ),
    },
    {
      name: 'Open, inside a sheet',
      render: () => (
        <FramedExample component="picker" example="Open, inside a sheet" title="Picker, open inside an open sheet" width={1024} height="32rem">
          <Behind>Open sheet</Behind>
          <Sheet open onOpenChange={keep}>
            <SheetContent closeLabel="Close sheet" initialFocus={false} aria-describedby={undefined}>
              <SheetHeader>
                <SheetTitle>Filters</SheetTitle>
                <SheetDescription>The picker portals into the sheet.</SheetDescription>
              </SheetHeader>
              <Several open />
            </SheetContent>
          </Sheet>
        </FramedExample>
      ),
    },
    {
      name: 'Open, inside a popover',
      render: () => (
        <FramedExample component="picker" example="Open, inside a popover" title="Picker, open inside an open popover" width={1024} height="28rem">
          <Stage>
            <Popover open onOpenChange={keep}>
              <PopoverTrigger render={<Button variant="secondary" />}>Job details</PopoverTrigger>
              <PopoverContent className="grid w-72 gap-2" initialFocus={false}>
                <PopoverTitle>Job UD-1042</PopoverTitle>
                <OpenPicker items={OWNERS} label="Owner" value="Maya" trigger="ghost" />
              </PopoverContent>
            </Popover>
          </Stage>
        </FramedExample>
      ),
    },
    {
      name: 'Phone, 375px',
      render: () => (
        <FramedExample component="picker" example="Phone, 375px" title="Picker, open at 375px on the bottom edge" width={375} height="40rem">
          <Stage note="Below 768px it is a sheet on the bottom edge with 44px options.">
            <Several open />
          </Stage>
        </FramedExample>
      ),
    },
  ],
  notInMatrix: {
    'Static twin':
      'None ships: a picker needs script for its search, its order and the apply-at-once. A static page uses ud-native-select or the static ChoiceGroup (tests/component-css.test.mjs).',
    Keys: 'tests/e2e/menus-and-pickers.spec.ts walks plan 3.5: the search first, Up and Down wrapping, Home, End, Enter, Esc with the focus back on the trigger.',
    Nesting:
      'Inside a Dialog, a Sheet and a Popover above; showcase/fixtures.html?fixture=overlay-nesting&widget=picker runs the seven checks in Chromium, Firefox and WebKit.',
  },
}) satisfies ComponentSpec;
