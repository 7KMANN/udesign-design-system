import { useState } from 'react';
import { AddFilter, FilterBar, FilterDrawer, useFilterBar, type FilterBarField } from '@/components/ui/filter-bar';
import { Search } from '@/components/ui/search';
import type { FilterValue } from '@/components/ui/view-state';
import { examplePage, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// The filter bar (W3-18, D-90 proposed). Each example holds its own filters in state, so nothing here
// touches the address; the job queue (?page=ops-queue&design=operations) keeps them in it. The words
// are the French set (the component follows <html lang>; lang="fr" pins it here).
const FIELDS: FilterBarField[] = [
  {
    id: 'status',
    label: 'Statut',
    kind: 'enum',
    plural: 'statuts',
    options: [
      { value: 'waiting', label: 'En attente du client' },
      { value: 'production', label: 'En production' },
      { value: 'ready', label: 'Prêt à ramasser' },
    ],
  },
  {
    id: 'method',
    label: 'Méthode',
    kind: 'enum',
    plural: 'méthodes',
    options: [
      { value: 'Embroidery', label: 'Broderie' },
      { value: 'DTF', label: 'DTF' },
      { value: 'Patch', label: 'Écusson' },
    ],
  },
];

function Example({ name, initial, count }: { name: string; initial: FilterValue[]; count: number }) {
  const [filters, setFilters] = useState<FilterValue[]>(initial);
  const bar = useFilterBar({ fields: FIELDS, value: filters, onValueChange: setFilters, lang: 'fr', shortcut: false });
  return (
    <div className="grid gap-2" lang="fr-CA">
      {/* The toolbar: the search, then "+ Filtre" (from 768px, while nothing is set) and the phone's
          "Filtres (n)". */}
      <div className="flex flex-wrap items-center gap-2">
        <Search label="Chercher un travail" landmark={`Travaux, ${name}`} formClassName="w-56 max-w-full" />
        <AddFilter bar={bar} />
        <FilterDrawer bar={bar} />
      </div>
      <FilterBar bar={bar} count={count} className="rounded-[var(--radius)] bg-[var(--card)]" />
    </div>
  );
}

export default examplePage({
  name: 'filter-bar',
  title: 'FilterBar',
  group: 'Content',
  useWhen:
    'The filters of a list or a table. No bar while nothing is set: "+ Filter" (ghost, the F key) sits in the toolbar. A set filter is a chip in a 44 view bar, with "+ Filter" and "Clear"; choosing a field opens its values at once, every change applies at once and the count is said politely. Under 768px "Filters (n)" opens a bottom drawer. The state lives in the address (view-state.ts). A field people split by every day is a filter, never a label on every row.',
  source: 'registry/new-york/ui/filter-bar.tsx',
  rules: [
    'D-90 (proposed): chips that exist only while set, the state in the address',
    'Kaleb, labels: "E. Show less (Recommended)": the method is a filter, not a label',
    'Δ-107 amended (Δ-152): from 768px the chips sit in the view bar, under it in a drawer',
    'Rule 5: the accent never in chrome',
    'Ban 20: 32px on a mouse in operations, 44px on touch and below 768px',
  ],
  examples: [
    {
      name: 'Nothing set',
      render: () => (
        <>
          <Example name="aucun filtre" initial={[]} count={12} />
          <Note>No bar: only &quot;+ Filtre&quot; in the toolbar. Choose a field and its values open at once; the chip that comes back is the next example.</Note>
        </>
      ),
    },
    {
      name: 'Two filters set',
      render: () => (
        <>
          <Example
            name="deux filtres"
            initial={[
              { field: 'status', op: 'is', values: ['production', 'ready'] },
              { field: 'method', op: 'is-not', values: ['DTF'] },
            ]}
            count={5}
          />
          <Note>&quot;Effacer&quot; takes every chip away and the bar with them; the focus goes back to &quot;+ Filtre&quot;.</Note>
        </>
      ),
    },
    {
      name: 'One filter, one value',
      render: () => <Example name="un filtre" initial={[{ field: 'status', op: 'is', values: ['waiting'] }]} count={3} />,
    },
  ],
  notInMatrix: {
    'Under 768px': 'The bar and "+ Filter" hide; "Filters (n)" opens a bottom drawer with one row per filter, "+ Add filter", the display options and Clear and Done. Open this page with viewport=mobile and frame=1, or the job queue on a phone.',
    'States of a chip': 'The FilterChip page holds each part in each state, with its static twin ud-filter-chip.',
    'The address': 'status=production,ready, method=!DTF, q, sort, group, cols, view and the page number: tests/components/view-state.test.ts and tests/e2e/filters-and-views.spec.ts.',
  },
  measure: '[data-slot="filter-bar"]',
}) satisfies ComponentSpec;
