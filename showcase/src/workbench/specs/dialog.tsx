import { useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { examplePage, FramedExample } from '../example-kit';
import { dialogCompare } from '../overlay-compare';
import type { ComponentSpec } from '../types';

// Copied from the System matrix (pages/KitchenSink.tsx, HeldDialogDemo). While its action runs, the
// dialog cannot close: closeDisabled holds the X, and onOpenChange ignores Escape and a press outside.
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
    <Dialog open={open} onOpenChange={(next) => !sending && setOpen(next)}>
      <DialogTrigger asChild>
        <Button variant="outline">Open held dialog</Button>
      </DialogTrigger>
      <HeldContent sending={sending} onCancel={() => setOpen(false)} onSend={send} />
    </Dialog>
  );
}

function HeldContent({ sending, onCancel, onSend }: { sending: boolean; onCancel?: () => void; onSend?: () => void }) {
  return (
    <DialogContent closeLabel="Close order" closeDisabled={sending} initialFocus={onSend !== undefined}>
      <DialogHeader>
        <DialogTitle>Send the order</DialogTitle>
        <DialogDescription asChild>
          <div className="grid gap-3">
            <p>While it sends, the close button, Escape and a press outside wait.</p>
            {/* Only the title row leaves room for the X, so a block here runs out to the footer's edge (D-41). */}
            <Alert tone="warning">
              <AlertTitle>Review before sending</AlertTitle>
              <AlertDescription>A block in the description lines up with the buttons below.</AlertDescription>
            </Alert>
          </div>
        </DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <Button variant="secondary" disabled={sending} onClick={onCancel}>
          Cancel
        </Button>
        {/* The dialog's one accent: it commits the work (rule 5, a modal gets its own one). */}
        <Button pending={sending} onClick={onSend}>
          Send the order
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}

// Behind an open dialog in a frame: the page that opened it.
const Behind = ({ children }: { children: string }) => (
  <div className="wbx-stage-page">
    <h1 className="ud-h2">Order UD-1042</h1>
    <p className="text-[var(--muted-foreground)]">The page that opened the dialog, under the backdrop.</p>
    <Button variant="outline">{children}</Button>
  </div>
);

// A frame keeps its dialog open: Escape and a press outside change nothing there, and the focus
// stays where it was (no autofocus), so the frame never takes it from the page around it.
const keep = () => undefined;

// One frame per size: each is its own example, so the accent Save appears once per frame.
const sizeExample = (size: 'sm' | 'lg') => ({
  name: `Open, size ${size}`,
  render: () => (
    <FramedExample component="dialog" example={`Open, size ${size}`} title={`Dialog, open at size ${size}`}>
      <Behind>Open dialog</Behind>
      <Dialog open onOpenChange={keep}>
        <DialogContent size={size} closeLabel="Close dialog" initialFocus={false}>
          <DialogHeader>
            <DialogTitle>{size === 'sm' ? 'Rename the view' : 'Compare the two quotes'}</DialogTitle>
            <DialogDescription>
              {size === 'sm' ? 'Size sm, 320 wide: one field or a confirm.' : 'Size lg, 640 wide: a form in two columns or a comparison.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary">Cancel</Button>
            <Button>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </FramedExample>
  ),
});

export default examplePage({
  name: 'dialog',
  title: 'Dialog',
  group: 'Overlays',
  useWhen:
    'A modal window over the page: a title, a description when it helps, a close button in its corner and the footer\'s actions. Use it when a task needs the person\'s whole attention before they go back to the page. It gets its own accent (rule 5).',
  source: 'registry/new-york/ui/dialog.tsx',
  rules: [
    'Rule 5: "A modal or side panel gets its own one."',
    'D-40, DESIGN.md "Dialogs and sheets": "While the dialog\'s action runs, closeDisabled disables it."',
    'D-41: "Only the title row keeps clear of the close button."',
    'DESIGN.md "Contrast and accessibility": "Dialogs require a title, description when helpful, focus containment, Escape behavior, and focus restoration."',
    'Rule 3: the clicked button shows pending',
    'DESIGN.md "Elevation": overlays use --shadow-3',
    'D-81 (proposed), DESIGN.md "Dialogs and sheets": size sm 320, md 480 (the default), lg 640',
    'D-81 (proposed): it enters on standard (opacity, scale from 0.98) and leaves on fast; since v5.0.0 a transition on Base UI\'s data-starting-style and data-ending-style, so the open dialog carries no transform (W5-08, Δ-S2a proposed)',
  ],
  examples: [
    {
      name: 'Trigger',
      render: () => (
        <div className="flex flex-wrap gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">Open dialog</Button>
            </DialogTrigger>
            <DialogContent closeLabel="Close dialog">
              <DialogTitle>Mobile-safe dialog</DialogTitle>
              <DialogDescription>Width, viewport height, focus, and close controls follow the shared contract.</DialogDescription>
            </DialogContent>
          </Dialog>
          <HeldDialogDemo />
        </div>
      ),
    },
    {
      name: 'Open',
      render: () => (
        <FramedExample component="dialog" example="Open" title="Dialog, open">
          <Behind>Open dialog</Behind>
          <Dialog open onOpenChange={keep}>
            <DialogContent closeLabel="Close dialog" initialFocus={false}>
              <DialogHeader>
                <DialogTitle>Mobile-safe dialog</DialogTitle>
                <DialogDescription>Width, viewport height, focus, and close controls follow the shared contract.</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="secondary">Cancel</Button>
                <Button>Save</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </FramedExample>
      ),
    },
    {
      name: 'Held while sending',
      render: () => (
        <FramedExample component="dialog" example="Held while sending" title="Dialog, held while its action runs">
          <Behind>Open held dialog</Behind>
          <Dialog open onOpenChange={keep}>
            <HeldContent sending />
          </Dialog>
        </FramedExample>
      ),
    },
    sizeExample('sm'),
    sizeExample('lg'),
    {
      name: 'Phone, 375px',
      render: () => (
        <FramedExample component="dialog" example="Phone, 375px" title="Dialog, open at 375px" width={375} height="36rem">
          <Behind>Open dialog</Behind>
          <Dialog open onOpenChange={keep}>
            <HeldContent sending={false} />
          </Dialog>
        </FramedExample>
      ),
    },
  ],
  notInMatrix: {
    'Open in a cell':
      'DialogContent portals to <body> unless its container prop names another element (W0-07); the overlay goes with it. The workbench still shows each open state as a frame: the showcase itself, at the frame\'s width, drawing only that dialog, because the dialog is placed against the viewport, not a grid cell.',
    'Static twin': 'None ships: a dialog needs script for its focus trap and dismissal (tests/component-css.test.mjs).',
  },
  blocks: [dialogCompare],
}) satisfies ComponentSpec;
