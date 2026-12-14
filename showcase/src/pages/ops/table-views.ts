// The production table's saved views and display (W3-29, D-91 proposed): page glue, not the
// component. Two built-in views (All jobs by status, Overdue) and one seeded personal view, kept in this
// browser's localStorage; the working state lives in the address (useViewState). Display writes the
// group, the sort and the visible columns. Wave 3 slice 2 rebuilds this table on DataTable: there
// the visible columns become TanStack's columnVisibility (tableColumnVisibility below).

import { createLocalViewStore, type FilterValue, type SavedView } from '@/components/ui/saved-views-core';
import { isLate, type Job } from './table-data';

export const TABLE_FIELDS = [{ id: 'status' }, { id: 'method' }, { id: 'due' }] as const;

export const TABLE_SORT = { id: 'due', desc: false };

export const TABLE_BUILT_IN: SavedView[] = [
  { id: 'all', name: 'All jobs', scope: 'built-in', state: { filters: [], group: 'status' } },
  // "Overdue", the word the table's dates use (D-75), never "Late".
  { id: 'overdue', name: 'Overdue', scope: 'built-in', state: { filters: [{ field: 'due', op: 'is', values: ['overdue'] }] } },
];

/** A personal view the showcase starts with: the DTF jobs, largest total first, without the method and station columns. */
const SEED: SavedView[] = [
  {
    id: 'dtf',
    name: 'DTF',
    scope: 'personal',
    state: { filters: [{ field: 'method', op: 'is', values: ['DTF'] }], sort: { id: 'total', desc: true }, columns: ['client', 'due', 'garment', 'qty', 'status', 'total', 'unit'] },
  },
];

export const tableViewStore = createLocalViewStore('udesign-showcase:ops-table:views', { seed: SEED });

export const TABLE_GROUPS = [
  { value: 'status', label: 'Status' },
  { value: 'method', label: 'Method' },
];

export const TABLE_SORTS = [
  { value: 'due', label: 'Due date' },
  { value: 'code', label: 'Code' },
  { value: 'client', label: 'Client' },
  { value: 'qty', label: 'Quantity' },
  { value: 'total', label: 'Total' },
];

/** The columns Display can hide, in the table's order. The checkbox and the code always show. */
export const TABLE_COLUMNS = [
  { value: 'client', label: 'Client' },
  { value: 'garment', label: 'Garment' },
  { value: 'method', label: 'Method' },
  { value: 'qty', label: 'Qty' },
  { value: 'unit', label: 'Unit price' },
  { value: 'total', label: 'Total' },
  { value: 'due', label: 'Due' },
  { value: 'station', label: 'Station' },
  { value: 'status', label: 'Status' },
] as const;
export type TableColumn = (typeof TABLE_COLUMNS)[number]['value'];

/** A view's columns as TanStack's columnVisibility: every column the view leaves out is false. */
export const tableColumnVisibility = (columns: readonly string[] | undefined): Record<string, boolean> =>
  Object.fromEntries(TABLE_COLUMNS.map((column) => [column.value, !columns || columns.includes(column.value)]));

const valuesOf = (job: Job, field: string): string[] => {
  if (field === 'status') return [job.status];
  if (field === 'method') return [job.method];
  if (field === 'due') return isLate(job) ? ['overdue'] : [];
  return [];
};

/** Whether a job passes every filter: is, any of the values; is not, none of them. */
export const matchesTableFilters = (job: Job, filters: FilterValue[]): boolean =>
  filters.every((filter) => {
    const has = valuesOf(job, filter.field).some((value) => filter.values.includes(value));
    return filter.op === 'is' ? has : !has;
  });
