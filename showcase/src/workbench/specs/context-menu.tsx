import { useEffect, useRef } from 'react';
import { ArrowRight, Check, ExternalLink, Link2, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from '@/components/ui/context-menu';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { KbdGroup } from '@/components/ui/kbd';
import { MenuItem, MenuSeparator, MenuSub, MenuSubContent, MenuSubTrigger } from '@/components/ui/menu';
import { Pressable } from '@/components/ui/pressable';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { examplePage, FramedExample, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

const keep = () => undefined;
const noAutoFocus = (event: Event) => event.preventDefault();

const STATIONS = ['Embroidery 1', 'Embroidery 2', 'DTF press', 'Packing'];
const PEOPLE = ['Théo', 'Rosalie', 'Samuel', 'Maya'];

// The actions of one row, or of every ticked row with the count in the words (plan 3.3).
function RowActions({ count = 1, submenuOpen = false }: { count?: number; submenuOpen?: boolean }) {
  const many = count > 1;
  return (
    <>
      {many ? null : (
        <MenuItem icon={<ExternalLink />} shortcut={<KbdGroup keys="enter" />}>
          Open
        </MenuItem>
      )}
      <MenuSub open={submenuOpen || undefined} onOpenChange={submenuOpen ? keep : undefined}>
        <MenuSubTrigger icon={<ArrowRight />}>{many ? `Move ${count} jobs to` : 'Move to'}</MenuSubTrigger>
        <MenuSubContent>
          {STATIONS.map((station) => (
            <MenuItem key={station}>{station}</MenuItem>
          ))}
        </MenuSubContent>
      </MenuSub>
      <MenuSub>
        <MenuSubTrigger icon={<UserRound />}>{many ? `Assign ${count} jobs to` : 'Assign to'}</MenuSubTrigger>
        <MenuSubContent>
          {PEOPLE.map((person) => (
            <MenuItem key={person}>{person}</MenuItem>
          ))}
        </MenuSubContent>
      </MenuSub>
      <MenuSeparator />
      <MenuItem icon={<Link2 />}>{many ? `Copy ${count} links` : 'Copy link'}</MenuItem>
    </>
  );
}

// A job row: a Pressable that opens the job, and around it the area the context menu opens on.
function Row({ code, title, ticked = false, menu }: { code: string; title: string; ticked?: boolean; menu?: React.ReactNode }) {
  return (
    <ContextMenu>
      <ContextMenuTrigger render={<li className="list-none" />}>
        <Pressable
          className="flex w-full items-center gap-3 rounded-[var(--radius)] px-3 py-2 text-left"
          aria-label={`${code}, ${title}${ticked ? ', ticked' : ''}`}
          data-selected={ticked || undefined}
          onClick={() => undefined}
        >
          {ticked ? <Check aria-hidden="true" className="size-4 shrink-0" /> : null}
          <span className="font-medium">{title}</span>
          <span className="ml-auto text-[var(--muted-foreground)]">{code}</span>
        </Pressable>
      </ContextMenuTrigger>
      <ContextMenuContent aria-label={`Actions for ${code}`}>{menu ?? <RowActions />}</ContextMenuContent>
    </ContextMenu>
  );
}

// Opens the row's context menu the way a right click does, once the frame has drawn it: a
// contextmenu event at a point on the row.
function OpenOnMount({ children, at = 0.4 }: { children: React.ReactNode; at?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = ref.current?.querySelector<HTMLElement>('[data-slot="pressable"]');
    if (!row) return;
    const timer = window.setTimeout(() => {
      const box = row.getBoundingClientRect();
      row.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: box.left + box.width * at, clientY: box.top + box.height / 2 }));
    }, 50);
    return () => window.clearTimeout(timer);
  }, [at]);
  return <div ref={ref}>{children}</div>;
}

const List = ({ ticked = false, submenuOpen = false }: { ticked?: boolean; submenuOpen?: boolean }) => (
  <ul className="grid max-w-md gap-1 p-0">
    <Row code="UD-1042" title="Caps, navy" ticked={ticked} menu={<RowActions count={ticked ? 3 : 1} submenuOpen={submenuOpen} />} />
    <Row code="UD-1043" title="Hoodies, black" ticked={ticked} />
    <Row code="UD-1044" title="Polos, white" ticked={ticked} />
  </ul>
);

const Behind = ({ children }: { children: string }) => (
  <div className="wbx-stage-page">
    <h1 className="ud-h2">Queue</h1>
    <p className="text-[var(--muted-foreground)]">The page under the backdrop.</p>
    <Button variant="outline">{children}</Button>
  </div>
);

export default examplePage({
  name: 'context-menu',
  title: 'ContextMenu',
  group: 'Overlays',
  useWhen:
    'The menu of a row or a card, opened where it is pointed at: a right click, Shift+F10 or the menu key on the focused row, a long press on touch. Its items are the Menu\'s. A shortcut, never the only path: every action is also on the record\'s menu or the bulk bar. On a ticked row it acts on every ticked row and says so. It never opens the row.',
  source: 'registry/new-york/ui/context-menu.tsx',
  rules: [
    'D-78 (proposed), DESIGN.md "Menus and pickers": a right click, Shift+F10, the menu key, a long press (500ms); focus returns to the row',
    'D-78 (proposed): a shortcut, never the only path; on a ticked row it acts on every ticked row and names the count',
    'Q2, "Title opens, controls work (Recommended)": a press on an item, or the press that closes the menu, never opens the row',
    'D-85 (proposed): modal; its backdrop takes the closing press',
    'D-80 (proposed): below 768px it opens on the bottom edge, as the Menu does',
    'D-76 (proposed): inside an open Dialog or Sheet it portals into it and the first Escape closes it only',
    'Δ-201 (proposed, W4-16): opened by Shift+F10 or the menu key, its first item is highlighted; the ListRow it acts on keeps its hover tone (data-menu-open) while it is open',
    'Δ-S2a (proposed, the brief\'s W4-17): in a ListRows with a selection a long press ticks the row instead; a right click and the keys still open the menu',
  ],
  states: ['rest', 'hover', 'pressed', 'focus-visible'],
  notApplicable: (example, state) =>
    example === 'Rows, closed' ? null : state === 'rest' ? null : 'An open context menu is drawn in a frame; the row\'s states are the first row.',
  examples: [
    {
      name: 'Rows, closed',
      render: () => (
        <>
          <List />
          <Note>Right click a row, or focus it and press Shift+F10 or the menu key.</Note>
        </>
      ),
    },
    {
      name: 'Open at the pointer',
      render: () => (
        <FramedExample component="context-menu" example="Open at the pointer" title="ContextMenu, open on a row" width={1024} height="22rem">
          <div className="wbx-stage-page">
            <OpenOnMount>
              <List />
            </OpenOnMount>
          </div>
        </FramedExample>
      ),
    },
    {
      name: 'Open, three ticked rows',
      render: () => (
        <FramedExample component="context-menu" example="Open, three ticked rows" title="ContextMenu, open on three ticked rows" width={1024} height="22rem">
          <div className="wbx-stage-page">
            <OpenOnMount>
              <List ticked />
            </OpenOnMount>
            <Note>On a ticked row the menu acts on every ticked row and names the count. Open is left out: it opens one record.</Note>
          </div>
        </FramedExample>
      ),
    },
    {
      name: 'Open, submenu open',
      render: () => (
        <FramedExample component="context-menu" example="Open, submenu open" title="ContextMenu, open with its submenu open" width={1024} height="22rem">
          <div className="wbx-stage-page">
            <OpenOnMount>
              <List submenuOpen />
            </OpenOnMount>
          </div>
        </FramedExample>
      ),
    },
    {
      name: 'Open, a card in the panel',
      render: () => (
        <FramedExample component="context-menu" example="Open, a card in the panel" title="ContextMenu, open on a row in a card" width={1024} height="24rem">
          <div data-slot="app-shell-panes" className="min-h-svh bg-[var(--shell-panel,var(--background))] p-6">
            <Card className="max-w-md">
              <CardHeader>
                <CardTitle>Waiting</CardTitle>
              </CardHeader>
              <CardContent>
                <OpenOnMount>
                  <List />
                </OpenOnMount>
              </CardContent>
            </Card>
          </div>
        </FramedExample>
      ),
    },
    {
      name: 'Open, inside a dialog',
      render: () => (
        <FramedExample component="context-menu" example="Open, inside a dialog" title="ContextMenu, open inside an open dialog" width={1024} height="30rem">
          <Behind>Open dialog</Behind>
          <Dialog open onOpenChange={keep}>
            <DialogContent closeLabel="Close dialog" onOpenAutoFocus={noAutoFocus}>
              <DialogHeader>
                <DialogTitle>Jobs for Café Mélo</DialogTitle>
                <DialogDescription>The menu portals into the dialog.</DialogDescription>
              </DialogHeader>
              <OpenOnMount>
                <List />
              </OpenOnMount>
            </DialogContent>
          </Dialog>
        </FramedExample>
      ),
    },
    {
      name: 'Open, inside a sheet',
      render: () => (
        <FramedExample component="context-menu" example="Open, inside a sheet" title="ContextMenu, open inside an open sheet" width={1024} height="30rem">
          <Behind>Open sheet</Behind>
          <Sheet open onOpenChange={keep}>
            <SheetContent closeLabel="Close sheet" onOpenAutoFocus={noAutoFocus} aria-describedby={undefined}>
              <SheetHeader>
                <SheetTitle>Jobs for Café Mélo</SheetTitle>
                <SheetDescription>The menu portals into the sheet.</SheetDescription>
              </SheetHeader>
              <OpenOnMount>
                <List />
              </OpenOnMount>
            </SheetContent>
          </Sheet>
        </FramedExample>
      ),
    },
    {
      name: 'Phone, 375px',
      render: () => (
        <FramedExample component="context-menu" example="Phone, 375px" title="ContextMenu, open at 375px on the bottom edge" width={375} height="34rem">
          <div className="wbx-stage-page">
            <OpenOnMount>
              <List />
            </OpenOnMount>
            <Note>On a phone a long press opens it, as a sheet on the bottom edge.</Note>
          </div>
        </FramedExample>
      ),
    },
  ],
  notInMatrix: {
    Disabled: 'A row is never disabled: a row that cannot be acted on has fewer items in its menu, each one disabled with its reason.',
    'Static twin':
      'None ships: a context menu needs script for the right click, the keys and the long press. A static page offers the same actions another way, as every context menu must.',
    Nesting:
      'Opened inside a Dialog and a Sheet above; showcase/fixtures.html?fixture=overlay-nesting&widget=context-menu runs the seven checks of base-ui-spike.md in Chromium, Firefox and WebKit.',
  },
}) satisfies ComponentSpec;
