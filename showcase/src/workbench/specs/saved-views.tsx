import * as React from 'react';
import { createLocalViewStore, memoryAddress, type SavedView } from '@/components/ui/saved-views-core';
import { ViewTabs } from '@/components/ui/saved-views';
import { useViewState } from '@/components/ui/use-view-state';
import { examplePage, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// Each example keeps its views in memory (a Storage of its own) and its address in memory, so a
// press here never touches the page's address or another example. The job queue
// (?page=ops-queue&design=operations) runs the same tabs on the browser's address and localStorage.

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

const BUILT_IN: Record<'fr' | 'en', SavedView[]> = {
  en: [
    { id: 'all', name: 'All jobs', scope: 'built-in', state: { filters: [] } },
    { id: 'mine', name: 'Mine', scope: 'built-in', state: { filters: [{ field: 'owner', op: 'is', values: ['Maya'] }] } },
    { id: 'overdue', name: 'Overdue', scope: 'built-in', state: { filters: [{ field: 'due', op: 'is', values: ['overdue'] }] } },
  ],
  fr: [
    { id: 'tout', name: 'Toutes les commandes', scope: 'built-in', state: { filters: [] } },
    { id: 'miennes', name: 'Les miennes', scope: 'built-in', state: { filters: [{ field: 'owner', op: 'is', values: ['Maya'] }] } },
    { id: 'retard', name: 'En retard', scope: 'built-in', state: { filters: [{ field: 'due', op: 'is', values: ['overdue'] }] } },
  ],
};
const PERSONAL: Record<'fr' | 'en', SavedView[]> = {
  en: [{ id: 'embroidery', name: 'Embroidery', scope: 'personal', state: { filters: [{ field: 'method', op: 'is', values: ['Embroidery'] }] } }],
  fr: [{ id: 'broderie', name: 'Broderie', scope: 'personal', state: { filters: [{ field: 'method', op: 'is', values: ['Embroidery'] }] } }],
};
const MANY: SavedView[] = ['Rush this week', 'Caps and patches', 'Waiting on blanks', 'Théo, DTF', 'Schools'].map((name, index) => ({
  id: `extra-${index}`,
  name,
  scope: 'personal',
  state: { filters: [{ field: 'status', op: 'is', values: [`s${index}`] }] },
}));
const FIELDS = [{ id: 'status' }, { id: 'method' }, { id: 'owner' }, { id: 'due' }];

// Each example names its nav ("Views, unsaved changes"): a page with one list has one "Views", but this
// page holds six, and a landmark's name tells them apart.
function Example({ lang = 'en', address = '', many = false, shared = false, name }: { lang?: 'fr' | 'en'; address?: string; many?: boolean; shared?: boolean; name: string }) {
  const [store] = React.useState(() => createLocalViewStore('views', { storage: memoryStorage(), seed: [...PERSONAL[lang], ...(many ? MANY : [])], canSaveShared: shared }));
  const [memory] = React.useState(() => memoryAddress(address));
  const views = useViewState({ store, builtIn: BUILT_IN[lang], fields: FIELDS, address: memory, lang });
  return (
    <div lang={lang === 'en' ? 'en' : 'fr-CA'} className="min-w-0 border-b border-[var(--border)]" style={many ? { maxWidth: '26rem' } : undefined}>
      <ViewTabs views={views} lang={lang} words={{ nav: name }} />
    </div>
  );
}

export default examplePage({
  name: 'saved-views',
  title: 'ViewTabs',
  group: 'Navigation',
  useWhen:
    "A list's saved views: the product's built-in ones, a person's own and the shared ones, as link tabs in the list's view bar. A view holds filters, search and display; the working state lives in the address (useViewState), storage is the product's (ViewStore). Sections of a record are Tabs, not this.",
  source: 'registry/new-york/ui/saved-views.tsx',
  rules: [
    'D-91 (proposed): saved views and display options, stored by the product',
    'D-92 (proposed): the underline look of link tabs, never the accent',
    'Rule 2: a pressed state',
    'Ban 11: an unsaved view is a dot and words, never a colour alone',
    'Kaleb: "32 everywhere on a mouse (Recommended)"',
  ],
  examples: [
    { name: 'The default view', render: () => <Example name="Views" /> },
    {
      name: 'Unsaved changes',
      render: () => (
        <>
          <Example name="Views, unsaved changes" address="view=embroidery&status=hold" />
          <Note>The view differs from what was saved: a 6px dot after its name, &quot;unsaved changes&quot; for a screen reader, and one ghost &quot;Save view&quot;. &quot;•••&quot; holds Save as new view, Discard changes, Rename, Duplicate, Set as default and Delete, which asks first.</Note>
        </>
      ),
    },
    {
      name: 'A built-in view changed',
      render: () => (
        <>
          <Example name="Views, a built-in view changed" address="view=mine&group=status" />
          <Note>A built-in view is only saved as new: its &quot;Save view&quot; asks for a name.</Note>
        </>
      ),
    },
    {
      name: 'Saved for everyone',
      render: () => (
        <>
          <Example name="Views, saved for everyone" address="view=embroidery&status=hold" shared />
          <Note>With a store that can (canSaveShared), &quot;•••&quot; also offers &quot;Save for everyone&quot;.</Note>
        </>
      ),
    },
    {
      name: 'More views than fit',
      render: () => (
        <>
          <Example name="Views, more than fit" many address="view=extra-4" />
          <Note>The views scroll sideways and the active one stays in view. A &quot;More (n)&quot; menu is the plan&apos;s cut line, left for a later wave.</Note>
        </>
      ),
    },
    { name: 'French page', render: () => <Example name="Vues" lang="fr" address="view=broderie&status=hold" /> },
  ],
  states: ['rest'],
  notInMatrix: {
    'Static twin': 'None ships: a view is saved, changed and kept by script. A static page links its views as ud-link-tabs, each link a view (plan 3.10).',
    'Open •••, + and Delete': 'They portal to the page: press them in a cell, or on the job queue (?page=ops-queue&design=operations).',
  },
}) satisfies ComponentSpec;
