import { type ReactNode, useState } from 'react';
import { Archive, ArrowRightLeft, Copy, FilePlus2, FolderOpen, LayoutList, Table2, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { memoryRecentStore } from '@/components/ui/command-core';
import { CommandMenuProvider, useCommandContext, useCommandMenu, useCommands, type CommandMenuItem, type CommandMenuSource } from '@/components/ui/command-menu';
import { examplePage, FramedExample, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// The command menu (W3-31, D-94 proposed). It is a modal, so its open states are drawn in frames;
// the Live example opens from its button only (its Ctrl+K is off here, so four quadrants never open
// four menus at once). The ops pages hold it for real: Ctrl+K on ?page=ops-queue.

const GOTO: CommandMenuItem[] = [
  { id: 'goto-queue', label: 'Job queue', group: 'goto', icon: <LayoutList />, keywords: ['file des travaux'], href: '#queue' },
  { id: 'goto-table', label: 'Production table', group: 'goto', icon: <Table2 />, keywords: ['tableau'], href: '#table' },
  { id: 'goto-record', label: 'Project record', group: 'goto', icon: <FolderOpen />, keywords: ['fiche'], href: '#record' },
  { id: 'new-job', label: 'New job', group: 'create', icon: <FilePlus2 />, shortcut: ['mod', 'j'] },
];

const STATUSES = ['Received', 'Ready', 'In production', 'On hold', 'Picked up'];

const context = (label: string): { label: string; items: CommandMenuItem[] } => ({
  label,
  items: [
    { id: 'ctx-open', label: 'Open', group: 'context', icon: <FolderOpen />, shortcut: ['o'] },
    {
      id: 'ctx-status',
      label: 'Change status…',
      group: 'context',
      icon: <ArrowRightLeft />,
      shortcut: ['s'],
      children: () => STATUSES.map((status) => ({ id: `status-${status}`, label: status, group: 'context' })),
    },
    { id: 'ctx-assign', label: 'Assign…', group: 'context', icon: <UserRound />, shortcut: ['a'], children: () => ['Maya', 'Samuel', 'Kaleb'].map((name) => ({ id: `assign-${name}`, label: name, group: 'context' })) },
    { id: 'ctx-copy', label: 'Copy link', group: 'context', icon: <Copy /> },
    { id: 'ctx-archive', label: 'Archive', group: 'context', icon: <Archive /> },
  ],
});

const keep = () => undefined;

/** The screen under the menu: it registers Go to and Create, and the context it names. */
function Commands({ contextLabel, children }: { contextLabel?: string; children?: ReactNode }) {
  useCommands(GOTO, []);
  useCommandContext(contextLabel ? context(contextLabel) : null, [contextLabel]);
  return <>{children}</>;
}

function Behind() {
  return (
    <div className="wbx-stage-page">
      <h1 className="ud-h2">Job queue</h1>
      <p className="text-[var(--muted-foreground)]">The page under the backdrop.</p>
    </div>
  );
}

// Types a query once the field is on the page, so a frame shows the state typing leads to.
function AutoType({ text, then }: { text: string; then?: 'enter' }) {
  return (
    <span
      hidden
      ref={(node) => {
        if (!node) return;
        window.setTimeout(() => {
          const input = node.ownerDocument.querySelector<HTMLInputElement>('[data-slot="command-menu-input"]');
          if (!input) return;
          const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
          setter?.call(input, text);
          input.dispatchEvent(new Event('input', { bubbles: true }));
          if (then === 'enter') window.setTimeout(() => input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })), 50);
        }, 300);
      }}
    />
  );
}

const never: CommandMenuSource = { group: 'jobs', search: () => new Promise(() => undefined) };
const refused: CommandMenuSource = { group: 'jobs', search: () => Promise.reject(new Error('offline')) };
const JOB_GROUPS = [{ id: 'jobs', label: 'Jobs', order: 5 }];

function Open({ query, contextLabel = 'J-2418', sources, then, recent = ['goto-table', 'new-job'] }: { query?: string; contextLabel?: string; sources?: CommandMenuSource[]; then?: 'enter'; recent?: string[] }) {
  const [store] = useState(() => memoryRecentStore(recent));
  return (
    <CommandMenuProvider defaultOpen shortcut={false} recentStore={store} navigate={keep} sources={sources} groups={JOB_GROUPS} lang="en">
      <Commands contextLabel={contextLabel}>
        <Behind />
        {query ? <AutoType text={query} then={then} /> : null}
      </Commands>
    </CommandMenuProvider>
  );
}

function LiveButton() {
  const menu = useCommandMenu();
  return (
    <Button variant="secondary" onClick={(event) => menu.open(event.currentTarget)}>
      Open the command menu
    </Button>
  );
}

function Live() {
  const [store] = useState(() => memoryRecentStore());
  const [ran, setRan] = useState('nothing yet');
  const items: CommandMenuItem[] = GOTO.map((item) => ({ ...item, href: undefined, run: () => setRan(item.label) }));
  return (
    <CommandMenuProvider shortcut={false} recentStore={store} lang="en">
      <LiveItems items={items} onRun={setRan} />
      <div className="grid justify-items-start gap-2">
        <LiveButton />
        <Note>Ran: {ran}. Type to filter, Up and Down move, Enter runs, Escape steps out of a sub-list, then closes.</Note>
      </div>
    </CommandMenuProvider>
  );
}

function LiveItems({ items, onRun }: { items: CommandMenuItem[]; onRun: (label: string) => void }) {
  useCommands(items, []);
  const ctx = context('J-2418');
  useCommandContext(
    {
      ...ctx,
      items: ctx.items.map((item) =>
        item.children
          ? { ...item, children: async () => (await item.children!()).map((child) => ({ ...child, run: () => onRun(`${item.label} ${child.label}`) })) }
          : { ...item, run: () => onRun(item.label) },
      ),
    },
    [],
  );
  return null;
}

export default examplePage({
  name: 'command-menu',
  title: 'CommandMenu',
  group: 'Overlays',
  useWhen:
    'Everything the app can do, one Ctrl or Cmd+K away, from any screen and any field: go to a screen, create a record, act on the highlighted or ticked records. Mount CommandMenuProvider once at the root; screens register their items. Never a visible button the screen has to find room for (show less); never an in-page filter on Ctrl+K.',
  source: 'registry/new-york/ui/command-menu.tsx',
  rules: [
    'D-94 (proposed): on Base UI Autocomplete inside the registry Dialog; Ctrl or Cmd+K is reserved for it',
    'D-94: Recent (empty query only), Actions for the context, Go to, Create, then the product\'s groups; at most 50 rows',
    'D-94: accents and case ignored; a word start ranks above a substring, the label above the keywords',
    'D-94: the highlighted row in the popup hover tone, never the accent (rule 5); rows 40, 44 on touch and under 768px',
    'D-94: full screen under 768px; Escape leaves a sub-list, then closes; the focus goes back to the opener',
    'Kaleb, Q3: "Apply now, 8s Annuler toast (Recommended)": an action it runs applies at once with its undo toast',
  ],
  examples: [
    { name: 'Live', render: () => <Live /> },
    {
      name: 'Open, empty query',
      render: () => (
        <FramedExample component="command-menu" example="Open, empty query" title="Command menu, open, empty query" height="36rem">
          <Open />
        </FramedExample>
      ),
    },
    {
      name: 'Open, filtered',
      render: () => (
        <FramedExample component="command-menu" example="Open, filtered" title="Command menu, filtered by a query" height="24rem">
          <Open query="sta" />
        </FramedExample>
      ),
    },
    {
      name: 'Open, sub-list',
      render: () => (
        <FramedExample component="command-menu" example="Open, sub-list" title="Command menu, the Change status sub-list" height="28rem">
          <Open query="change status" then="enter" />
        </FramedExample>
      ),
    },
    {
      name: 'Open, searching',
      render: () => (
        <FramedExample component="command-menu" example="Open, searching" title="Command menu while a source searches" height="22rem">
          <Open query="2418" sources={[never]} contextLabel="" />
        </FramedExample>
      ),
    },
    {
      name: 'Open, search failed',
      render: () => (
        <FramedExample component="command-menu" example="Open, search failed" title="Command menu after a source failed" height="22rem">
          <Open query="2418" sources={[refused]} contextLabel="" />
        </FramedExample>
      ),
    },
    {
      name: 'Phone, 375px',
      render: () => (
        <FramedExample component="command-menu" example="Phone, 375px" title="Command menu at 375px, full screen" width={375} height="40rem">
          <Open contextLabel="3 jobs" />
        </FramedExample>
      ),
    },
  ],
  notInMatrix: {
    'Static twin': 'None: filtering as one types, the keys and the focus need script, and D-83 adds no module for it. A static page links its screens in its navigation.',
    'Hover, focus, pressed': 'A row takes the popup hover tone while highlighted (keys or pointer) and the pressed tone while pressed; the frames show the highlighted first row. tests/e2e/command-menu.spec.ts presses, types and runs.',
    Keys: 'Ctrl or Cmd+K from a field, Up and Down wrap, Enter runs and closes, Backspace in an empty field drops the context chip, Escape leaves a sub-list then closes: tests/components/command-menu.test.tsx.',
  },
}) satisfies ComponentSpec;
