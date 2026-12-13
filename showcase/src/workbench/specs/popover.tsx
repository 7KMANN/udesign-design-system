import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from '@/components/ui/popover';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { examplePage, FramedExample, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// A frame keeps its overlays open: a press outside and Escape change nothing there, and no overlay
// takes the focus, so the frame never takes it from the page around it.
const keep = () => undefined;
const noAutoFocus = (event: Event) => event.preventDefault();

// What a popover holds: a short detail, not a list (a list of actions is a Menu, of values a Picker).
const Detail = () => (
  <>
    <PopoverTitle>Order UD-1042</PopoverTitle>
    <PopoverDescription>Ships on December 18. 48 embroidered caps, paid in full.</PopoverDescription>
  </>
);

function Live({ disabled = false }: { disabled?: boolean }) {
  return (
    <Popover>
      <PopoverTrigger disabled={disabled} render={<Button variant="secondary" />}>
        Order details
      </PopoverTrigger>
      <PopoverContent className="w-72">
        <Detail />
      </PopoverContent>
    </Popover>
  );
}

// Open and held open in a frame: the trigger shows its pressed step while the popup is open.
const OpenPopover = ({ label = 'Order details', side }: { label?: string; side?: 'top' | 'bottom' }) => (
  <Popover open onOpenChange={keep}>
    <PopoverTrigger render={<Button variant="secondary" />}>{label}</PopoverTrigger>
    <PopoverContent className="w-72" initialFocus={false} side={side}>
      <Detail />
    </PopoverContent>
  </Popover>
);

// Behind an open dialog or sheet in a frame: the page that opened it.
const Behind = ({ children }: { children: string }) => (
  <div className="wbx-stage-page">
    <h1 className="ud-h2">Order UD-1042</h1>
    <p className="text-[var(--muted-foreground)]">The page under the backdrop.</p>
    <Button variant="outline">{children}</Button>
  </div>
);

// A short form in a popover: a note on the order, one field and its save.
function NoteForm() {
  const [note, setNote] = useState('Logo centred, 8 cm');
  return (
    <Popover open onOpenChange={keep}>
      <PopoverTrigger render={<Button variant="secondary" />}>Edit the note</PopoverTrigger>
      {/* A popover is a dialog to assistive technology: it needs a name (W2-37's frame check found it nameless). */}
      <PopoverContent className="w-80" initialFocus={false} aria-label="Edit the note">
        <form className="grid gap-2 p-1.5" onSubmit={(event) => event.preventDefault()}>
          <label className="ud-label" htmlFor="popover-note">
            Production note
          </label>
          <input id="popover-note" className="ud-input" value={note} onChange={(event) => setNote(event.target.value)} />
          <div className="flex justify-end gap-2">
            <Button type="submit" variant="secondary">
              Save the note
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}

export default examplePage({
  name: 'popover',
  title: 'Popover',
  group: 'Overlays',
  useWhen:
    'A box anchored to its trigger for content that is not a list: a short detail, a preview, a small form. It is non-modal, so the page stays usable, and a press outside or Escape closes it. Never a menu: a list of actions is a Menu, a list of values a Picker.',
  source: 'registry/new-york/ui/popover.tsx',
  rules: [
    'D-76 (proposed), DESIGN.md "Overlays": inside an open Dialog or Sheet it portals into it, is positioned fixed, and the first Escape closes the popover only',
    'D-78 (proposed): a popover holds content, never a list of actions or values',
    'DESIGN.md "Overlays": --popover, the one --overlay-border edge, --shadow-3, --radius-lg, --z-popover',
    'Rule 4: it opens on --motion-duration-fast with the enter easing and closes with the exit easing',
    'Rule 2: the trigger is a Button (render), so it keeps the Button\'s press; open, it shows the pressed step',
    'Ban 13: the popup has a name, its PopoverTitle',
  ],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notApplicable: (example, state) =>
    example === 'Trigger' ? null : state === 'rest' ? null : 'An open popover is drawn in a frame; the trigger\'s states are the first row.',
  examples: [
    {
      name: 'Trigger',
      render: (cell) => <Live disabled={cell.state === 'disabled'} />,
    },
    {
      name: 'Open, on the canvas',
      render: () => (
        <FramedExample component="popover" example="Open, on the canvas" title="Popover, open on the canvas" height="16rem">
          <div className="wbx-stage-page">
            <OpenPopover />
          </div>
        </FramedExample>
      ),
    },
    {
      name: 'Open, a short form',
      render: () => (
        <FramedExample component="popover" example="Open, a short form" title="Popover, open with a short form" height="18rem">
          <div className="wbx-stage-page">
            <NoteForm />
          </div>
        </FramedExample>
      ),
    },
    {
      name: 'Open, a card in the panel',
      render: () => (
        <FramedExample component="popover" example="Open, a card in the panel" title="Popover, open from a card in the work panel" height="20rem">
          <div data-slot="app-shell-panes" className="min-h-svh bg-[var(--shell-panel,var(--background))] p-6">
            <Card className="max-w-sm">
              <CardHeader>
                <CardTitle>Caps, navy</CardTitle>
              </CardHeader>
              <CardContent>
                <OpenPopover />
              </CardContent>
            </Card>
          </div>
        </FramedExample>
      ),
    },
    {
      name: 'Open, inside a dialog',
      render: () => (
        <FramedExample component="popover" example="Open, inside a dialog" title="Popover, open inside an open dialog" height="28rem">
          <Behind>Open dialog</Behind>
          <Dialog open onOpenChange={keep}>
            <DialogContent closeLabel="Close dialog" onOpenAutoFocus={noAutoFocus}>
              <DialogHeader>
                <DialogTitle>Review the order</DialogTitle>
                <DialogDescription>The popover portals into the dialog and shows past its edge, unclipped.</DialogDescription>
              </DialogHeader>
              <div>
                <OpenPopover />
              </div>
            </DialogContent>
          </Dialog>
        </FramedExample>
      ),
    },
    {
      name: 'Open, inside a sheet',
      render: () => (
        <FramedExample component="popover" example="Open, inside a sheet" title="Popover, open inside an open sheet" height="28rem">
          <Behind>Open sheet</Behind>
          <Sheet open onOpenChange={keep}>
            <SheetContent closeLabel="Close sheet" onOpenAutoFocus={noAutoFocus} aria-describedby={undefined}>
              <SheetHeader>
                <SheetTitle>Order UD-1042</SheetTitle>
                <SheetDescription>The popover portals into the sheet.</SheetDescription>
              </SheetHeader>
              <div>
                <OpenPopover />
              </div>
            </SheetContent>
          </Sheet>
        </FramedExample>
      ),
    },
    {
      name: 'Phone, 375px',
      render: () => (
        <FramedExample component="popover" example="Phone, 375px" title="Popover, open at 375px" width={375} height="20rem">
          <div className="wbx-stage-page">
            <OpenPopover />
            <Note>At 375px the popover stays anchored; it is never wider than the room the positioner measures.</Note>
          </div>
        </FramedExample>
      ),
    },
  ],
  notInMatrix: {
    'Static twin':
      'None ships: a popover needs script for its position and dismissal. The static overlays of wave 2 are ud-dialog, ud-sheet and ud-toast (tests/component-css.test.mjs).',
    Nesting:
      'Opened inside a Dialog and a Sheet above; showcase/fixtures.html?fixture=overlay-nesting runs the seven checks of base-ui-spike.md in Chromium, Firefox and WebKit (tests/e2e/overlay-nesting-chromium, -firefox and -webkit.spec.ts).',
  },
}) satisfies ComponentSpec;
