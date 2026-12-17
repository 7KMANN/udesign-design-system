import { Archive, ArrowRightLeft, Trash2, UserRound } from 'lucide-react';
import { BulkBar, type BulkAction, type BulkBarProps } from '@/components/ui/bulk-bar';
import type { PickerOption } from '@/components/ui/picker';
import { useSelection } from '@/components/ui/use-selection';
import { examplePage, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// Placeholder jobs: the bar acts on ticked rows, so each example holds a selection of its own. The
// actions do nothing here; the job queue (?page=ops-queue) applies them with their undo toast.
const IDS = Array.from({ length: 12 }, (_, index) => `J-${2418 + index}`);
const STATUSES: PickerOption[] = [
  { value: 'waiting', label: 'En attente' },
  { value: 'production', label: 'En production' },
  { value: 'ready', label: 'Prêt' },
];
const OWNERS: PickerOption[] = ['Léo', 'Maya', 'Théo'].map((name) => ({ value: name, label: name }));

const ACTIONS: BulkAction[] = [
  { id: 'move', label: 'Déplacer vers', icon: <ArrowRightLeft />, options: STATUSES, onPick: () => undefined },
  { id: 'assign', label: 'Attribuer à', icon: <UserRound />, options: OWNERS, onPick: () => undefined },
  { id: 'archive', label: 'Archiver', icon: <Archive />, onSelect: () => undefined },
  { id: 'delete', label: 'Supprimer', icon: <Trash2 />, onSelect: () => undefined, destructive: true },
];
const ACTIONS_EN: BulkAction[] = [
  { id: 'move', label: 'Move to', icon: <ArrowRightLeft />, options: STATUSES.map((status, index) => ({ ...status, label: ['Waiting', 'In production', 'Ready'][index] })), onPick: () => undefined },
  { id: 'assign', label: 'Assign to', icon: <UserRound />, options: OWNERS, onPick: () => undefined },
  { id: 'archive', label: 'Archive', icon: <Archive />, onSelect: () => undefined },
  { id: 'delete', label: 'Delete', icon: <Trash2 />, onSelect: () => undefined, destructive: true },
];

function Example({ ticked, total, ...props }: { ticked: number; total?: number } & Partial<BulkBarProps>) {
  const selection = useSelection({ ids: IDS, total, defaultValue: { mode: 'some', ids: new Set(IDS.slice(0, ticked)), anchor: IDS[0] } });
  return (
    // The bar floats at the foot of its pane; here each example is a short pane of its own. Layout
    // containment keeps the phone form's fixed bar inside it, not at the foot of the workbench.
    <div className="flex min-h-24 flex-col justify-end [contain:layout]" lang={props.lang === 'en' ? 'en' : 'fr-CA'}>
      {selection.count ? (
        <BulkBar selection={selection} actions={props.lang === 'en' ? ACTIONS_EN : ACTIONS} lang="fr" {...props} />
      ) : (
        <Note>Nothing ticked: the bar is gone. Tick a row in the job queue to bring it back.</Note>
      )}
    </div>
  );
}

export default examplePage({
  name: 'bulk-bar',
  title: 'BulkBar',
  group: 'Actions',
  useWhen:
    'The actions for the ticked rows of a list or a table, shown only while rows are ticked. A list floats it at the foot of its pane; a table puts it in its view bar. An action applies at once with its undo toast and clears the ticks; a delete, an invoice or money confirms first. Up to 3 ghost actions on a desk (as many as fit its pane), 1 on a phone, the rest in "•••" with the destructive ones last. Never the accent.',
  source: 'registry/new-york/ui/bulk-bar.tsx',
  rules: [
    'D-87 (proposed): the bulk bar and "Select all"',
    'Kaleb, Q3: "Apply now, 8s Annuler toast (Recommended)"',
    'D-77 (proposed): deletes, invoices and money confirm first and stay off the undo stack',
    'Rule 5: one accent per screen, never in a repeated or bulk bar',
    'Ban 16: no control without a pressed state',
  ],
  examples: [
    { name: '3 ticked, floating', render: () => <Example ticked={3} /> },
    {
      name: 'Select all 312',
      render: () => (
        <>
          <Example ticked={12} total={312} />
          <Note>Every loaded row is ticked and the query finds 312: the button switches the selection to all of them, less any unticked after. A pane too narrow for the bar, as in the four-quadrant view, moves the actions into "•••" one at a time, then this button (Δ-159).</Note>
        </>
      ),
    },
    {
      name: 'One action, the rest in •••',
      render: () => (
        <>
          <Example ticked={3} visible={{ desk: 1, phone: 1 }} />
          <Note>The phone form: below 768px the bar holds one action, is fixed to the screen&apos;s foot and lifts the toasts above it (--bulk-bar-inset; --toaster-inset-bottom stays the page&apos;s).</Note>
        </>
      ),
    },
    { name: "In a table's view bar", render: () => <Example ticked={2} placement="bar" /> },
    { name: 'English page', render: () => <Example ticked={1} lang="en" /> },
  ],
  states: ['rest'],
  notInMatrix: {
    'Static twin': 'None ships: the selection needs script (the range, the count, Select all, the apply-at-once with undo). A static list ticks native checkboxes and offers its actions as buttons (plan 3.10).',
    'Open •••': 'An open menu portals to the page: press "•••" in a cell, or open the job queue (?page=ops-queue).',
  },
}) satisfies ComponentSpec;
