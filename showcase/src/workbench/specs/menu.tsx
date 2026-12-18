import { forwardRef, useState, type AnchorHTMLAttributes } from 'react';
import { ArrowRight, Copy, Ellipsis, ExternalLink, Link2, Printer, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { KbdGroup } from '@/components/ui/kbd';
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuLinkItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from '@/components/ui/menu';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { examplePage, FramedExample, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// A frame keeps its overlays open: a press outside and Escape change nothing there, and no overlay
// takes the focus, so the frame never takes it from the page around it.
const keep = () => undefined;

const STATIONS = ['Embroidery 1', 'Embroidery 2', 'DTF press', 'Packing'];

// A router's link, as Next's <Link>: an <a> that handles its own press. Here it stays on the page.
const RouterLink = forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement>>((props, ref) => (
  <a ref={ref} {...props} onClick={(event) => event.preventDefault()} />
));
RouterLink.displayName = 'RouterLink';

// The record's "more" menu: a group, shortcuts, a submenu, and the destructive item last.
function Items({ highlight = false, submenuOpen = false }: { highlight?: boolean; submenuOpen?: boolean }) {
  return (
    <>
      <MenuGroup>
        <MenuLabel>Job UD-1042</MenuLabel>
        {/* Δ-272 (proposed): it opens a page, so it is a link, through the router's link (ban 17). */}
        <MenuLinkItem render={<RouterLink href="/jobs/UD-1042" />} icon={<ExternalLink />} shortcut={<KbdGroup keys="enter" />} className={highlight ? 'bg-[var(--interactive-hover)]' : undefined}>
          Open
        </MenuLinkItem>
        <MenuItem icon={<Link2 />} shortcut={<KbdGroup keys="mod+l" />}>
          Copy link
        </MenuItem>
        <MenuItem icon={<Copy />} shortcut={<KbdGroup keys="mod+d" />}>
          Duplicate
        </MenuItem>
      </MenuGroup>
      <MenuSub open={submenuOpen || undefined} onOpenChange={submenuOpen ? keep : undefined}>
        <MenuSubTrigger icon={<ArrowRight />}>Move to</MenuSubTrigger>
        <MenuSubContent>
          {STATIONS.map((station) => (
            <MenuItem key={station}>{station}</MenuItem>
          ))}
        </MenuSubContent>
      </MenuSub>
      <MenuItem icon={<Printer />} disabled description="The proof is not approved yet.">
        Print the work order
      </MenuItem>
      <MenuSeparator />
      <MenuItem variant="destructive" icon={<Trash2 />}>
        Delete
      </MenuItem>
    </>
  );
}

function Live({ disabled = false }: { disabled?: boolean }) {
  return (
    <Menu>
      <MenuTrigger disabled={disabled} render={<Button variant="secondary" />}>
        Actions
      </MenuTrigger>
      <MenuContent>
        <Items />
      </MenuContent>
    </Menu>
  );
}

// Open and held open in a frame: the trigger shows its pressed step while the popup is open.
const OpenMenu = ({ highlight, submenuOpen, icon = false }: { highlight?: boolean; submenuOpen?: boolean; icon?: boolean }) => (
  <Menu open onOpenChange={keep}>
    {icon ? (
      <MenuTrigger render={<Button variant="ghost" size="icon" aria-label="More actions for UD-1042" />}>
        <Ellipsis aria-hidden="true" />
      </MenuTrigger>
    ) : (
      <MenuTrigger render={<Button variant="secondary" />}>Actions</MenuTrigger>
    )}
    <MenuContent>
      <Items highlight={highlight} submenuOpen={submenuOpen} />
    </MenuContent>
  </Menu>
);

// Checkbox and radio items: the columns a table shows, and how it sorts.
function Choices() {
  const [columns, setColumns] = useState({ client: true, due: true, station: false });
  const [sort, setSort] = useState('due');
  return (
    <Menu open onOpenChange={keep}>
      <MenuTrigger render={<Button variant="secondary" />}>View</MenuTrigger>
      <MenuContent>
        <MenuGroup>
          <MenuLabel>Columns</MenuLabel>
          <MenuCheckboxItem checked={columns.client} onCheckedChange={(checked) => setColumns((c) => ({ ...c, client: checked }))}>
            Client
          </MenuCheckboxItem>
          <MenuCheckboxItem checked={columns.due} onCheckedChange={(checked) => setColumns((c) => ({ ...c, due: checked }))}>
            Due date
          </MenuCheckboxItem>
          <MenuCheckboxItem checked={columns.station} onCheckedChange={(checked) => setColumns((c) => ({ ...c, station: checked }))}>
            Station
          </MenuCheckboxItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuGroup>
          <MenuLabel>Sort by</MenuLabel>
          <MenuRadioGroup value={sort} onValueChange={(value) => setSort(String(value))}>
            <MenuRadioItem value="due">Due date</MenuRadioItem>
            <MenuRadioItem value="client">Client</MenuRadioItem>
            <MenuRadioItem value="created">Created</MenuRadioItem>
          </MenuRadioGroup>
        </MenuGroup>
      </MenuContent>
    </Menu>
  );
}

// Behind an open dialog or sheet in a frame: the page that opened it.
const Behind = ({ children }: { children: string }) => (
  <div className="wbx-stage-page">
    <h1 className="ud-h2">Order UD-1042</h1>
    <p className="text-[var(--muted-foreground)]">The page under the backdrop.</p>
    <Button variant="outline">{children}</Button>
  </div>
);

export default examplePage({
  name: 'menu',
  title: 'Menu',
  group: 'Overlays',
  useWhen:
    'A list of actions opened from a button: a record\'s "more" menu, a toolbar\'s overflow, a view\'s columns and sort. Modal: its backdrop takes the press that closes it. No inputs (a list that needs a search is a Picker) and no accent; a destructive item goes last, after a separator. Below 768px it opens as a sheet on the bottom edge.',
  source: 'registry/new-york/ui/menu.tsx',
  rules: [
    'D-78 (proposed), DESIGN.md "Menus and pickers": items at --control-height (32 on a mouse, 44 on touch and below 768px), a 16px icon column, 8px gaps',
    'D-78 (proposed): no accent and no input in a menu; a destructive item last, after a MenuSeparator, in --tone-danger-foreground',
    'Δ-272 (proposed), ban 17: an item that opens a page ("Open") is a MenuLinkItem, through the router\'s link; it closes the menu when followed',
    'D-76 (proposed), DESIGN.md "Overlays": inside an open Dialog or Sheet it portals into it, is positioned fixed, and the first Escape closes the menu only',
    'D-80 (proposed): below 768px the same popup is pinned to the bottom edge: full width, --radius-lg top corners, a backdrop, a grab handle, at most 70svh',
    'D-85 (proposed): modal, so the closing press lands on the backdrop, never on the row under it (Q2)',
    'Rule 2: an item shows the hover step when highlighted and the pressed step on a press; the trigger is a Button (render) and keeps its press',
    'Rule 4: it opens on --motion-duration-fast with the enter easing and closes with the exit easing',
    'Plan 3.5: Enter, Space or Down open on the first item, Up on the last; Up and Down wrap; Home, End, typeahead; Right and Left for a submenu; Esc returns focus to the trigger',
  ],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notApplicable: (example, state) =>
    example === 'Trigger' ? null : state === 'rest' ? null : 'An open menu is drawn in a frame; the trigger\'s states are the first row.',
  examples: [
    {
      name: 'Trigger',
      render: (cell) => <Live disabled={cell.state === 'disabled'} />,
    },
    {
      name: 'Open, on the canvas',
      render: () => (
        <FramedExample component="menu" example="Open, on the canvas" title="Menu, open on the canvas" height="26rem">
          <div className="wbx-stage-page">
            <OpenMenu />
          </div>
        </FramedExample>
      ),
    },
    {
      name: 'Open, highlighted item',
      render: () => (
        <FramedExample component="menu" example="Open, highlighted item" title="Menu, open with the first item highlighted" height="26rem">
          <div className="wbx-stage-page">
            <OpenMenu highlight />
            <Note>The first item shows the highlight a pointer or the arrow keys give it (forced here with the hover step). Print is disabled: it stays reachable by the keys and says why.</Note>
          </div>
        </FramedExample>
      ),
    },
    {
      name: 'Open, submenu open',
      render: () => (
        <FramedExample component="menu" example="Open, submenu open" title="Menu, open with its submenu open" width={1024} height="26rem">
          <div className="wbx-stage-page">
            <OpenMenu submenuOpen />
          </div>
        </FramedExample>
      ),
    },
    {
      name: 'Open, checkbox and radio items',
      render: () => (
        <FramedExample component="menu" example="Open, checkbox and radio items" title="Menu, open with checkbox and radio items" height="26rem">
          <div className="wbx-stage-page">
            <Choices />
          </div>
        </FramedExample>
      ),
    },
    {
      name: 'Open, a card in the panel',
      render: () => (
        <FramedExample component="menu" example="Open, a card in the panel" title="Menu, open from a card in the work panel" height="32rem">
          <div data-slot="app-shell-panes" className="min-h-svh bg-[var(--shell-panel,var(--background))] p-6">
            <Card className="max-w-sm">
              <CardHeader>
                <CardTitle>Caps, navy</CardTitle>
              </CardHeader>
              <CardContent>
                <OpenMenu icon />
              </CardContent>
            </Card>
          </div>
        </FramedExample>
      ),
    },
    {
      name: 'Open, inside a dialog',
      render: () => (
        <FramedExample component="menu" example="Open, inside a dialog" title="Menu, open inside an open dialog" height="44rem">
          <Behind>Open dialog</Behind>
          <Dialog open onOpenChange={keep}>
            <DialogContent closeLabel="Close dialog" initialFocus={false}>
              <DialogHeader>
                <DialogTitle>Review the order</DialogTitle>
                <DialogDescription>The menu portals into the dialog and shows past its edge, unclipped.</DialogDescription>
              </DialogHeader>
              <div>
                <OpenMenu />
              </div>
            </DialogContent>
          </Dialog>
        </FramedExample>
      ),
    },
    {
      name: 'Open, inside a sheet',
      render: () => (
        <FramedExample component="menu" example="Open, inside a sheet" title="Menu, open inside an open sheet" height="40rem">
          <Behind>Open sheet</Behind>
          <Sheet open onOpenChange={keep}>
            <SheetContent closeLabel="Close sheet" initialFocus={false} aria-describedby={undefined}>
              <SheetHeader>
                <SheetTitle>Order UD-1042</SheetTitle>
                <SheetDescription>The menu portals into the sheet.</SheetDescription>
              </SheetHeader>
              <div>
                <OpenMenu icon />
              </div>
            </SheetContent>
          </Sheet>
        </FramedExample>
      ),
    },
    {
      name: 'Phone, 375px',
      render: () => (
        <FramedExample component="menu" example="Phone, 375px" title="Menu, open at 375px on the bottom edge" width={375} height="40rem">
          <div className="wbx-stage-page">
            <OpenMenu icon />
            <Note>Below 768px the menu is a sheet on the bottom edge: full width, a grab handle, 44px items, the safe area below. A press on the backdrop or Escape closes it.</Note>
          </div>
        </FramedExample>
      ),
    },
  ],
  notInMatrix: {
    'Static twin':
      'None ships: a menu needs script for roving focus, typeahead, submenus and dismissal. A static page offers its actions as buttons or links (tests/component-css.test.mjs).',
    Nesting:
      'Opened inside a Dialog and a Sheet above; showcase/fixtures.html?fixture=overlay-nesting&widget=menu runs the seven checks of base-ui-spike.md, a submenu included, in Chromium, Firefox and WebKit.',
    Keys: 'tests/e2e/menus-and-pickers.spec.ts walks every key of plan 3.5 on the live trigger.',
  },
}) satisfies ComponentSpec;
