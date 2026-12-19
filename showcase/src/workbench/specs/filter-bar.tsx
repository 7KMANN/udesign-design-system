import { useState } from 'react';
import { AddFilter, FilterBar, FilterDrawer, useFilterBar, type FilterBarField } from '@/components/ui/filter-bar';
import { Search } from '@/components/ui/search';
import type { FilterValue } from '@/components/ui/view-state';
import { barMarkup as staticFilterBar, type FilterChipOptions } from '../../../../js/static/filter-bar';
import { examplePage, Markup, Note } from '../example-kit';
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

// v5.1.0 (Δ-281): a field the server reads with one value and no "is not", such as GlobalVision's
// to-buy list's paid status. Its chip says "is" as text and its Picker takes one value.
const SINGLE_FIELDS: FilterBarField[] = [
  {
    id: 'paid',
    label: 'Paiement',
    kind: 'enum',
    single: true,
    options: [
      { value: 'paye', label: 'Payé' },
      { value: 'non-paye', label: 'Non payé' },
    ],
  },
  FIELDS[1],
];

// The static twin (v5.1.0, Δ-282): the row udStatic.markup.filterBar writes, unmounted here; the
// script's "+ Filtre" keys and the removes are tests/static-build.test.mjs and tests/e2e/static-twins.spec.ts.
// One value a chip: a static chip's value is one native select.
const chipOf = (fields: FilterBarField[], filter: FilterValue): FilterChipOptions => {
  const field = fields.find((item) => item.id === filter.field)!;
  return { field: field.id, label: field.label, op: filter.op, single: field.single, options: field.options.map(({ value, label }) => ({ value, label })), value: filter.values[0] };
};
const StaticRow = ({ initial, fields = FIELDS }: { initial: FilterValue[]; fields?: FilterBarField[] }) => {
  // As AddFilter: every field has its chip, so "+ Filtre" goes rather than offer nothing.
  const unset = fields.filter((field) => !initial.some((filter) => filter.field === field.id)).map(({ id, label }) => ({ id, label }));
  return <Markup html={staticFilterBar({ chips: initial.map((filter) => chipOf(fields, filter)), add: unset.length ? { fields: unset } : undefined })} />;
};

function Example({ name, initial, count, fields = FIELDS }: { name: string; initial: FilterValue[]; count: number; fields?: FilterBarField[] }) {
  const [filters, setFilters] = useState<FilterValue[]>(initial);
  const bar = useFilterBar({ fields, value: filters, onValueChange: setFilters, lang: 'fr', shortcut: false });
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
    'Δ-281 (proposed): a single field says "is" as text and takes one value; operators are English in every language (Kaleb)',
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
      static: () => <StaticRow initial={[]} />,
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
      static: () => (
        <>
          <StaticRow
            initial={[
              { field: 'status', op: 'is', values: ['production'] },
              { field: 'method', op: 'is-not', values: ['DTF'] },
            ]}
          />
          <Note>One value a chip: a static chip&apos;s value is one native select. Every field has its chip, so the row has no &quot;+ Filtre&quot; left.</Note>
        </>
      ),
    },
    {
      name: 'One filter, one value',
      render: () => <Example name="un filtre" initial={[{ field: 'status', op: 'is', values: ['waiting'] }]} count={3} />,
      static: () => <StaticRow initial={[{ field: 'status', op: 'is', values: ['waiting'] }]} />,
    },
    {
      name: 'A single field',
      render: () => (
        <>
          <Example
            name="un seul choix"
            fields={SINGLE_FIELDS}
            initial={[
              { field: 'paid', op: 'is', values: ['non-paye'] },
              { field: 'method', op: 'is-not', values: ['DTF'] },
            ]}
            count={4}
          />
          <Note>&quot;Paiement&quot; is single (Δ-281, proposed): its server reads one value and no &quot;is not&quot;, so &quot;is&quot; is plain text and its values take one choice. The operators are English in every language (Kaleb, 2026-12-18). &quot;Méthode&quot; beside it keeps its operator menu.</Note>
        </>
      ),
      static: () => (
        <StaticRow
          fields={SINGLE_FIELDS}
          initial={[
            { field: 'paid', op: 'is', values: ['non-paye'] },
            { field: 'method', op: 'is-not', values: ['DTF'] },
          ]}
        />
      ),
    },
  ],
  notInMatrix: {
    'Under 768px': 'The bar and "+ Filter" hide; "Filters (n)" opens a bottom drawer with one row per filter, "+ Add filter", the display options and Clear and Done. Open this page with viewport=mobile and frame=1, or the job queue on a phone. The static row folds the same way with filterBar({ drawer: true }) (v5.2.0, Q-08): examples/static-catalog.html at 375.',
    'States of a chip': 'The FilterChip page holds each part in each state, with its static twin ud-filter-chip.',
    'Static keys': 'The static row is the markup udStatic.markup.filterBar writes, unmounted here: dist/ud-static.js sends ud-filter-add on a choice or Enter in "+ Filtre", never on the arrows of the closed select, and ud-filter-remove from a chip (examples/static-catalog.html, tests/static-build.test.mjs).',
    'The address': 'status=production,ready, method=!DTF, q, sort, group, cols, view and the page number: tests/components/view-state.test.ts and tests/e2e/filters-and-views.spec.ts.',
  },
  staticLabel: 'Static ud-filter-bar',
  staticClasses: () => 'ud-filter-bar',
  measure: '[data-slot="filter-bar"]',
}) satisfies ComponentSpec;
