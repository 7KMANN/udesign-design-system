import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Field, FieldLabel } from '@/components/ui/field';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { examplePage, FramedExample, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

const keep = () => undefined;
const noAutoFocus = (event: Event) => event.preventDefault();

interface Garment {
  value: string;
  label: string;
}
const GARMENTS: Garment[] = [
  { value: 'pc54', label: 'Port & Company PC54, tee' },
  { value: 'pc78h', label: 'Port & Company PC78H, hoodie' },
  { value: 'st350', label: 'Sport-Tek ST350, performance tee' },
  { value: 'c112', label: 'Port Authority C112, cap' },
  { value: 'k500', label: 'Port Authority K500, polo' },
];
const GROUPED = [
  { value: 'Tops', items: GARMENTS.filter((g) => g.value !== 'c112') },
  { value: 'Headwear', items: GARMENTS.filter((g) => g.value === 'c112') },
];

const label = (item: Garment | null) => item?.label ?? '';

/** The field: a Field label, the Input as the combobox, the list under it. */
function GarmentField({ open, grouped = false, disabled = false, defaultValue = null, inputValue }: { open?: boolean; grouped?: boolean; disabled?: boolean; defaultValue?: Garment | null; inputValue?: string }) {
  const [value, setValue] = useState<Garment | null>(defaultValue);
  const id = useId();
  return (
    <Field className="w-72">
      <FieldLabel htmlFor={id}>Garment</FieldLabel>
      <Combobox
        items={grouped ? GROUPED : GARMENTS}
        value={value}
        onValueChange={setValue}
        itemToStringLabel={label}
        isItemEqualToValue={(a: Garment, b: Garment) => a.value === b.value}
        disabled={disabled}
        open={open}
        onOpenChange={open ? keep : undefined}
        inputValue={inputValue}
      >
        <ComboboxInput id={id} placeholder="Find a garment" triggerLabel="Show garments" />
        <ComboboxContent>
          <ComboboxEmpty>No garment matches.</ComboboxEmpty>
          <ComboboxList>
            {grouped
              ? (group: (typeof GROUPED)[number]) => (
                  <ComboboxGroup key={group.value} items={group.items}>
                    <ComboboxGroupLabel>{group.value}</ComboboxGroupLabel>
                    {group.items.map((item) => (
                      <ComboboxItem key={item.value} value={item}>
                        {item.label}
                      </ComboboxItem>
                    ))}
                  </ComboboxGroup>
                )
              : (item: Garment) => (
                  <ComboboxItem key={item.value} value={item}>
                    {item.label}
                  </ComboboxItem>
                )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}

const Behind = ({ children }: { children: string }) => (
  <div className="wbx-stage-page">
    <h1 className="ud-h2">Quote Q-2207</h1>
    <p className="text-[var(--muted-foreground)]">The page under the backdrop.</p>
    <Button variant="outline">{children}</Button>
  </div>
);

export default examplePage({
  name: 'combobox',
  title: 'Combobox',
  group: 'Fields',
  useWhen:
    'A field in a form that types to find its value in a list: a garment on a quote, a client on an order. The field is the registry Input with role="combobox"; the list narrows as you type. Non-modal and anchored under the field, on a phone too. A value picked in a row, a cell or a peek, with the search inside the popup, is a Picker.',
  source: 'registry/new-york/ui/combobox.tsx',
  rules: [
    'D-79 (proposed), DESIGN.md "Menus and pickers": the field form, ComboboxInput render={<Input />} with role="combobox", a listbox of options',
    'D-76 (proposed): inside an open Dialog or Sheet it portals into it, is positioned fixed, and the first Escape closes the list only',
    'Rule 2: an option shows the hover step when active and the pressed step on a press; the chevron has its own press',
    'Ban 20: 44px targets on touch: the field and the options are --control-height',
    'Wave 2 open issue 1 (proposed): a tap selects an option in WebKit too, where Base UI\'s prevented press sent no click (tapSelects); measured in Playwright\'s WebKit at 375px, a real iPhone is unconfirmed',
  ],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notApplicable: (example, state) =>
    example === 'Field' || example === 'Field, chosen' ? null : state === 'rest' ? null : 'An open list is drawn in a frame; the field\'s states are the first rows.',
  examples: [
    { name: 'Field', render: (cell) => <GarmentField disabled={cell.state === 'disabled'} /> },
    { name: 'Field, chosen', render: (cell) => <GarmentField disabled={cell.state === 'disabled'} defaultValue={GARMENTS[1]} /> },
    {
      name: 'Open, the list',
      render: () => (
        <FramedExample component="combobox" example="Open, the list" title="Combobox, open with its list" width={1024} height="22rem">
          <div className="wbx-stage-page">
            <GarmentField open defaultValue={GARMENTS[0]} />
          </div>
        </FramedExample>
      ),
    },
    {
      name: 'Open, groups',
      render: () => (
        <FramedExample component="combobox" example="Open, groups" title="Combobox, open with groups" width={1024} height="24rem">
          <div className="wbx-stage-page">
            <GarmentField open grouped />
          </div>
        </FramedExample>
      ),
    },
    {
      name: 'Open, nothing found',
      render: () => (
        <FramedExample component="combobox" example="Open, nothing found" title="Combobox, open with no match" width={1024} height="14rem">
          <div className="wbx-stage-page">
            <GarmentField open inputValue="Gildan" />
          </div>
        </FramedExample>
      ),
    },
    {
      name: 'Open, a card in the panel',
      render: () => (
        <FramedExample component="combobox" example="Open, a card in the panel" title="Combobox, open in a card in the work panel" width={1024} height="24rem">
          <div data-slot="app-shell-panes" className="min-h-svh bg-[var(--shell-panel,var(--background))] p-6">
            <Card className="max-w-sm">
              <CardHeader>
                <CardTitle>Line 1</CardTitle>
              </CardHeader>
              <CardContent>
                <GarmentField open />
              </CardContent>
            </Card>
          </div>
        </FramedExample>
      ),
    },
    {
      name: 'Open, inside a dialog',
      render: () => (
        <FramedExample component="combobox" example="Open, inside a dialog" title="Combobox, open inside an open dialog" width={1024} height="30rem">
          <Behind>Open dialog</Behind>
          <Dialog open onOpenChange={keep}>
            <DialogContent closeLabel="Close dialog" onOpenAutoFocus={noAutoFocus}>
              <DialogHeader>
                <DialogTitle>Add a line</DialogTitle>
                <DialogDescription>The list portals into the dialog and shows past its edge, unclipped.</DialogDescription>
              </DialogHeader>
              <GarmentField open />
            </DialogContent>
          </Dialog>
        </FramedExample>
      ),
    },
    {
      name: 'Open, inside a sheet',
      render: () => (
        <FramedExample component="combobox" example="Open, inside a sheet" title="Combobox, open inside an open sheet" width={1024} height="30rem">
          <Behind>Open sheet</Behind>
          <Sheet open onOpenChange={keep}>
            <SheetContent closeLabel="Close sheet" onOpenAutoFocus={noAutoFocus} aria-describedby={undefined}>
              <SheetHeader>
                <SheetTitle>Add a line</SheetTitle>
                <SheetDescription>The list portals into the sheet.</SheetDescription>
              </SheetHeader>
              <GarmentField open />
            </SheetContent>
          </Sheet>
        </FramedExample>
      ),
    },
    {
      name: 'Phone, 375px',
      render: () => (
        <FramedExample component="combobox" example="Phone, 375px" title="Combobox, open at 375px" width={375} height="26rem">
          <div className="wbx-stage-page">
            <GarmentField open />
            <Note>The list stays under the field on a phone: a sheet on the bottom edge would sit under the keyboard. A tap on an option selects it in Playwright's WebKit at 375px too (wave 2 open issue 1); a real iPhone is unconfirmed.</Note>
          </div>
        </FramedExample>
      ),
    },
  ],
  notInMatrix: {
    'Static twin':
      'None ships: a combobox needs script to filter and pick as one types. A static form uses ud-native-select, or an <input> with a <datalist> (tests/component-css.test.mjs).',
    Nesting:
      'Opened inside a Dialog and a Sheet above; showcase/fixtures.html?fixture=overlay-nesting&widget=combobox runs the seven checks in Chromium, Firefox and WebKit, with the WebKit 375 tap kept as test.fixme.',
  },
}) satisfies ComponentSpec;
