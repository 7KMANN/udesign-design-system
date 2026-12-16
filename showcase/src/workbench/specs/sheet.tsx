import { Button } from '@/components/ui/button';
import { Lockup } from '@/components/ui/lockup';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { examplePage, FramedExample } from '../example-kit';
import { sheetCompare } from '../overlay-compare';
import type { ComponentSpec } from '../types';

const keep = () => undefined;

// Behind an open sheet in a frame: the page that opened it.
const Behind = () => (
  <div className="wbx-stage-page">
    <h1 className="ud-h2">Order UD-1042</h1>
    <p className="text-[var(--muted-foreground)]">The page that opened the sheet, under the backdrop.</p>
    <Button variant="outline">Open sheet</Button>
  </div>
);

const SECTIONS = ['Tableau', 'Commandes', 'Production', 'Soumissions', 'Clients'];

// The phone navigation (D-36): the sidebar's nav, opened from the toolbar's menu button. Ghost, never the accent.
const Nav = () => (
  <nav aria-label="Principal" className="flex flex-col py-2">
    {SECTIONS.map((section) => (
      <Button
        key={section}
        variant="ghost"
        className="justify-start px-4 aria-[current=page]:bg-[var(--sidebar-accent)] aria-[current=page]:font-semibold"
        aria-current={section === 'Production' ? 'page' : undefined}
      >
        {section}
      </Button>
    ))}
  </nav>
);

const Details = () => (
  <>
    <SheetHeader>
      <SheetTitle>Responsive sheet</SheetTitle>
      <SheetDescription>The panel is full width on mobile and bounded on larger screens.</SheetDescription>
    </SheetHeader>
    <SheetFooter>
      <Button variant="secondary">Cancel</Button>
      {/* The side panel's own accent (rule 5). */}
      <Button>Save</Button>
    </SheetFooter>
  </>
);

export default examplePage({
  name: 'sheet',
  title: 'Sheet',
  group: 'Overlays',
  useWhen:
    'A panel that slides over the page from one edge, with a title and a close button in its corner. Use it for details or a short task beside the page, and on phones for the navigation the sidebar holds on a desktop (side="left").',
  source: 'registry/new-york/ui/sheet.tsx',
  rules: [
    'Rule 5: "A modal or side panel gets its own one."',
    'D-36, DESIGN.md "Layout": "In operations below md, AppShellSidebar hides and the same navigation opens in a Sheet (side=\\"left\\")"',
    'D-40: closeDisabled holds the close button while the action runs; hideClose removes it',
    'D-41: "Only the title row keeps clear of the close button."',
    'DESIGN.md "Layout": "Bottom actions include the safe-area inset."',
    'D-81 (proposed), DESIGN.md "Dialogs and sheets": a bottom sheet rounds its top corners, a top sheet its bottom ones, at --radius-lg; a side sheet stays square',
    'D-81 (proposed): it slides from its edge on standard and leaves on fast; since v5.0.0 a transition on Base UI\'s data-starting-style and data-ending-style, and only a fade under reduced motion (W5-08, Δ-S2a proposed)',
    'Δ-113 (proposed): a SheetContent with no description passes aria-describedby={undefined}, as the navigation sheet does',
  ],
  examples: [
    {
      name: 'Trigger',
      render: () => (
        <div className="flex flex-wrap gap-2">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline">Open sheet</Button>
            </SheetTrigger>
            <SheetContent closeLabel="Close sheet">
              <SheetTitle>Responsive sheet</SheetTitle>
              <SheetDescription>The panel is full width on mobile and bounded on larger screens.</SheetDescription>
            </SheetContent>
          </Sheet>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline">Open the navigation</Button>
            </SheetTrigger>
            <SheetContent side="left" closeLabel="Fermer" aria-describedby={undefined} className="w-[min(20rem,85vw)] bg-[var(--sidebar)] text-[var(--sidebar-foreground)]">
              <SheetHeader>
                <SheetTitle>
                  <Lockup className="h-6" />
                </SheetTitle>
              </SheetHeader>
              <Nav />
            </SheetContent>
          </Sheet>
        </div>
      ),
    },
    {
      name: 'Open, right side',
      render: () => (
        <FramedExample component="sheet" example="Open, right side" title="Sheet, open on the right">
          <Behind />
          <Sheet open onOpenChange={keep}>
            <SheetContent closeLabel="Close sheet" initialFocus={false}>
              <Details />
            </SheetContent>
          </Sheet>
        </FramedExample>
      ),
    },
    {
      name: 'Open, left side, the phone navigation',
      render: () => (
        <FramedExample component="sheet" example="Open, left side, the phone navigation" title="Sheet, the navigation open on the left" width={375} height="36rem" pin="operations">
          <Behind />
          {/* Copied from examples/operations-queue.tsx: the same nav as the sidebar, in a left sheet. */}
          <Sheet open onOpenChange={keep}>
            <SheetContent
              side="left"
              closeLabel="Fermer"
              aria-describedby={undefined}
              initialFocus={false}
              className="w-[min(20rem,85vw)] bg-[var(--sidebar)] text-[var(--sidebar-foreground)]"
            >
              <SheetHeader>
                <SheetTitle>
                  <Lockup className="h-6" />
                </SheetTitle>
              </SheetHeader>
              <Nav />
            </SheetContent>
          </Sheet>
        </FramedExample>
      ),
    },
    {
      name: 'Open, bottom, phone',
      render: () => (
        <FramedExample component="sheet" example="Open, bottom, phone" title="Sheet, open at the bottom at 375px" width={375} height="32rem">
          <Behind />
          <Sheet open onOpenChange={keep}>
            <SheetContent side="bottom" closeLabel="Close sheet" initialFocus={false}>
              <Details />
            </SheetContent>
          </Sheet>
        </FramedExample>
      ),
    },
  ],
  notInMatrix: {
    'Open in a cell':
      'SheetContent portals to <body> unless its container prop names another element (W0-07); the overlay goes with it. The workbench still shows each open state as a frame of its own, because a sheet docks to the viewport\'s edge, not a grid cell\'s.',
    'Static twin': 'None ships: a sheet needs script for its focus trap and dismissal. The static shell opens its nav with the native popover instead (AppShell page).',
  },
  blocks: [sheetCompare],
}) satisfies ComponentSpec;
