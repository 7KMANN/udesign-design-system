import * as React from 'react';
import { DisplayOptions } from '@/components/ui/display-options';
import { createLocalViewStore, memoryAddress, type SavedView } from '@/components/ui/saved-views-core';
import { useViewState } from '@/components/ui/use-view-state';
import { examplePage, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// Each example holds its view in memory: a Storage of its own and an address of its own, so a change
// here never touches the page's address. The queue and the table (?page=ops-queue, ?page=ops-table)
// run it on the browser's address.

function memoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => void data.delete(key),
    setItem: (key, value) => void data.set(key, value),
  };
}

const WORDS = {
  en: {
    view: 'All jobs',
    groups: [
      { value: 'status', label: 'Status' },
      { value: 'owner', label: 'Owner' },
    ],
    sorts: [
      { value: 'due', label: 'Due date' },
      { value: 'code', label: 'Job code' },
      { value: 'total', label: 'Total' },
    ],
    switches: [{ value: 'completed', label: 'Show completed jobs' }],
    columns: [
      { value: 'code', label: 'Code' },
      { value: 'client', label: 'Client' },
      { value: 'method', label: 'Method' },
      { value: 'qty', label: 'Qty' },
      { value: 'total', label: 'Total' },
      { value: 'due', label: 'Due' },
    ],
    layouts: [
      { value: 'list', label: 'List' },
      { value: 'table', label: 'Table' },
    ],
  },
  fr: {
    view: 'Toutes les commandes',
    groups: [
      { value: 'status', label: 'Statut' },
      { value: 'owner', label: 'Responsable' },
    ],
    sorts: [
      { value: 'due', label: 'Échéance' },
      { value: 'code', label: 'Numéro' },
      { value: 'total', label: 'Total' },
    ],
    switches: [{ value: 'completed', label: 'Afficher les commandes terminées' }],
    columns: [
      { value: 'code', label: 'Numéro' },
      { value: 'client', label: 'Client' },
      { value: 'method', label: 'Méthode' },
      { value: 'qty', label: 'Qté' },
      { value: 'total', label: 'Total' },
      { value: 'due', label: 'Échéance' },
    ],
    layouts: [
      { value: 'list', label: 'Liste' },
      { value: 'table', label: 'Tableau' },
    ],
  },
};

function Example({ lang = 'en', inline = false, address = '', columns = false, layout = false }: { lang?: 'fr' | 'en'; inline?: boolean; address?: string; columns?: boolean; layout?: boolean }) {
  const words = WORDS[lang];
  const [builtIn] = React.useState<SavedView[]>(() => [{ id: 'all', name: words.view, scope: 'built-in', state: { filters: [], group: 'status' } }]);
  const [store] = React.useState(() => createLocalViewStore('views', { storage: memoryStorage() }));
  const [memory] = React.useState(() => memoryAddress(address));
  const [shape, setShape] = React.useState('table');
  const views = useViewState({ store, builtIn, address: memory, defaults: { sort: { id: 'due', desc: false } }, lang });
  return (
    <div lang={lang === 'en' ? 'en' : 'fr-CA'} className={inline ? 'w-80 max-w-full' : undefined}>
      <DisplayOptions
        views={views}
        inline={inline}
        // Off on the workbench: many examples share the page, and Shift+V would open the first one.
        shortcut={false}
        lang={lang}
        groupBy={words.groups}
        sortBy={words.sorts}
        switches={words.switches}
        columns={columns ? words.columns : undefined}
        layout={layout ? { value: shape, choices: words.layouts, onValueChange: setShape } : undefined}
      />
    </div>
  );
}

export default examplePage({
  name: 'display-options',
  title: 'DisplayOptions',
  group: 'Actions',
  useWhen:
    'How a list or a table shows its active view: group, sort, the page\'s switches and the visible properties, behind one ghost "Display" button (Shift+V) in the view bar. Under 768px the same rows are a section of the Filters drawer. Never density: that is the Appearance setting.',
  source: 'registry/new-york/ui/display-options.tsx',
  rules: [
    'D-91 (proposed): saved views and display options, stored by the product',
    'D-93 (proposed): the visible properties are a ToggleGroup, the layout a segmented ChoiceGroup',
    'Rule 5: one accent per screen: Display is ghost, Set as default secondary',
    'Ban 30: one toolbar row: the options sit behind one button',
    'Kaleb, Q7: density is the app-wide Appearance setting, not a display option',
  ],
  examples: [
    { name: 'The Display button', render: () => <Example /> },
    {
      name: 'Open, as a section',
      render: () => (
        <>
          <Example inline columns />
          <Note>What the popover holds, 320 wide: Group by and Sort by as native selects (no popup inside the popup), Descending, the page&apos;s switches, the visible properties, Reset and Set as default.</Note>
        </>
      ),
    },
    {
      name: 'Changed from the view',
      render: () => (
        <>
          <Example inline columns address="sort=-total&cols=code,client,total" />
          <Note>The display differs from the view&apos;s: Reset goes back to it, Set as default saves it into the view.</Note>
        </>
      ),
    },
    { name: 'With a layout', render: () => <Example inline layout /> },
    { name: 'French page', render: () => <Example inline columns lang="fr" /> },
  ],
  states: ['rest'],
  notInMatrix: {
    'Static twin': 'None ships: the display is part of a saved view, which needs script. A static page offers its sort and group as links or a ud-native-select in a form.',
    'Open popover': 'It portals to the page: press Display in a cell, or Shift+V on the job queue (?page=ops-queue&design=operations).',
  },
}) satisfies ComponentSpec;
