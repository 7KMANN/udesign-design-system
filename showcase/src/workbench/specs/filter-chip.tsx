import { FilterChip, type FilterBarField } from '@/components/ui/filter-bar';
import type { FilterValue } from '@/components/ui/view-state';
import type { ComponentSpec, MatrixCell } from '../types';

// The filter chip alone (W3-17, D-90 proposed): one part of the filter-bar item, its states in the
// matrix. Rows: what the chip holds. The forced state lands on every part of the chip at once (the
// operator, the value and the remove), so one cell shows each part's hover or press; in use one part
// takes it at a time. The static row is ud-filter-chip, the twin: buttons that open nothing.
const VALUES = ['one value', 'several values', 'is not'] as const;

const STATUS: FilterBarField = {
  id: 'status',
  label: 'Status',
  kind: 'enum',
  plural: 'statuses',
  options: [
    { value: 'waiting', label: 'Waiting on client' },
    { value: 'production', label: 'In production' },
    { value: 'ready', label: 'Ready for pickup' },
  ],
};

const filterOf = (row: string): FilterValue =>
  row === 'several values'
    ? { field: 'status', op: 'is', values: ['production', 'ready'] }
    : { field: 'status', op: row === 'is not' ? 'is-not' : 'is', values: ['production'] };

const valueText = (row: string) => (row === 'several values' ? '2 statuses' : 'In production');

const staticChip = (cell: MatrixCell) => {
  const disabled = cell.state === 'disabled';
  const op = cell.values.value === 'is not' ? 'is not' : 'is';
  return (
    <span className="ud-filter-chip" role="group" aria-label={`${cell.label} filter`} aria-disabled={disabled || undefined}>
      <span className="ud-filter-chip-field">{cell.label}</span>
      <button type="button" className="ud-filter-chip-op" aria-label={`${cell.label} filter operator: ${op}`} disabled={disabled}>
        {op}
      </button>
      <button type="button" className="ud-filter-chip-value" aria-label={`${cell.label}: ${valueText(cell.values.value)}`} disabled={disabled}>
        {valueText(cell.values.value)}
      </button>
      <button type="button" className="ud-filter-chip-remove" aria-label={`Remove ${cell.label} filter`} disabled={disabled} />
    </span>
  );
};

export default {
  name: 'filter-chip',
  title: 'FilterChip',
  group: 'Content',
  useWhen:
    'One set filter of a list, in its view bar: the field, the operator (is, is not), the value (one value by name, several by count) and the remove. A chip exists only while its filter is set; "+ Filter" adds one (the FilterBar page). It is part of the filter-bar item.',
  source: 'registry/new-york/ui/filter-bar.tsx',
  rules: [
    'D-90: chips that exist only while set, a 1px gap between parts, --radius outer corners',
    'Rule 5: the accent never in chrome; --secondary and its steps',
    'Ban 16: no control without a pressed state',
    'Ban 20: 32px on a mouse in operations, 44px on touch and below 768px',
    'Ban 13: the remove is named for its field ("Remove Status filter")',
    'DESIGN.md Contrast: muted text sits on --secondary only at rest',
  ],
  axes: [{ name: 'value', label: 'Holds', values: VALUES }],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notInMatrix: {
    'Forced state': 'The matrix forces a state on every part of the chip at once. In use, one part takes hover or press at a time; the field text never does.',
    Open: 'The operator opens a Menu and the value a Picker, both portalled to <body>: the FilterBar page and tests/e2e/filters-and-views.spec.ts open them.',
    Pending: 'A filter applies at once; it has no pending state.',
    Error: 'A filter is not a field and cannot be invalid.',
  },
  label: 'Status',
  render: (cell) => (
    <FilterChip lang="en" field={{ ...STATUS, label: cell.label }} value={filterOf(cell.values.value)} disabled={cell.state === 'disabled'} />
  ),
  staticTwin: {
    label: 'Static ud-filter-chip',
    classes: () => 'ud-filter-chip',
    render: staticChip,
  },
  measure: '.ud-filter-chip',
} satisfies ComponentSpec;
