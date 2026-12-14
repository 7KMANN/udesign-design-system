// The job queue's saved views and display (W3-29, D-91 proposed): page glue, not the component.
// Three built-in views (All jobs, Mine, Overdue) and one seeded personal view, kept in this browser's
// localStorage by createLocalViewStore; the working state lives in the address (useViewState).

import { createLocalViewStore, type FilterValue, type SavedView, type ViewState } from '@/components/ui/saved-views-core';
import { isOverdue, type Job, ME, methods, STATUS, STATUS_ORDER, type StatusId } from './queue-data';

/** The filter fields and their params. Due is an enum of presets (plan 3.6): "overdue". */
export const QUEUE_FIELDS = [{ id: 'status' }, { id: 'method' }, { id: 'owner' }, { id: 'due' }] as const;

export const QUEUE_SORT = { id: 'due', desc: false };

export const QUEUE_BUILT_IN: SavedView[] = [
  { id: 'all', name: 'All jobs', scope: 'built-in', state: { filters: [] } },
  { id: 'mine', name: 'Mine', scope: 'built-in', state: { filters: [{ field: 'owner', op: 'is', values: [ME] }] } },
  { id: 'overdue', name: 'Overdue', scope: 'built-in', state: { filters: [{ field: 'due', op: 'is', values: ['overdue'] }] } },
];

/** A personal view the showcase starts with, so a saved one shows before anyone saves. */
const SEED: SavedView[] = [
  { id: 'embroidery', name: 'Embroidery', scope: 'personal', state: { filters: [{ field: 'method', op: 'is', values: ['Embroidery'] }], group: 'status' } },
];

export const queueViewStore = createLocalViewStore('udesign-showcase:ops-queue:views', { seed: SEED });

export const QUEUE_GROUPS = [
  { value: 'status', label: 'Status' },
  { value: 'owner', label: 'Owner' },
];

export const QUEUE_SORTS = [
  { value: 'due', label: 'Due date' },
  { value: 'code', label: 'Job code' },
  { value: 'client', label: 'Client' },
];

export const QUEUE_SWITCHES = [{ value: 'completed', label: 'Show completed jobs' }];

/** The values a field's "is" filter holds. */
export const filterValues = (state: ViewState, field: string): string[] => state.filters.find((filter) => filter.field === field && filter.op === 'is')?.values ?? [];

/** The state with a field's "is" filter set to these values, or dropped when there are none. */
export const withFilter = (state: ViewState, field: string, values: string[]): ViewState => ({
  ...state,
  filters: [...state.filters.filter((filter) => filter.field !== field), ...(values.length ? [{ field, op: 'is' as const, values }] : [])],
});

const valuesOf = (job: Job, field: string): string[] => {
  if (field === 'status') return [job.status];
  if (field === 'method') return methods(job);
  if (field === 'owner') return [job.assignee];
  if (field === 'due') return isOverdue(job) ? ['overdue'] : [];
  return [];
};

/** Whether a job passes every filter: is, any of the values; is not, none of them. */
export const matchesFilters = (job: Job, filters: FilterValue[]): boolean =>
  filters.every((filter) => {
    const has = valuesOf(job, filter.field).some((value) => filter.values.includes(value));
    return filter.op === 'is' ? has : !has;
  });

/** Sorts by the view's sort, ties broken by code. */
export const sortJobs = (jobs: Job[], sort: { id: string; desc: boolean }): Job[] =>
  [...jobs].sort((a, b) => {
    const key = (job: Job) => (sort.id === 'code' ? job.code : sort.id === 'client' ? job.client : job.due);
    const order = key(a).localeCompare(key(b));
    return (sort.desc ? -order : order) || a.code.localeCompare(b.code);
  });

/** The groups, in the status order or by owner name, each with its jobs in the list's order. */
export function groupJobs(jobs: Job[], group: string | undefined): { key: string; label: string; jobs: Job[] }[] | null {
  if (group === 'status') {
    return STATUS_ORDER.map((id: StatusId) => ({ key: id, label: STATUS[id].label, jobs: jobs.filter((job) => job.status === id) })).filter((g) => g.jobs.length);
  }
  if (group === 'owner') {
    return [...new Set(jobs.map((job) => job.assignee))]
      .sort((a, b) => a.localeCompare(b))
      .map((name) => ({ key: name, label: name, jobs: jobs.filter((job) => job.assignee === name) }));
  }
  return null;
}
