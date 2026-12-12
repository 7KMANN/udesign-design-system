import { Input } from '@/components/ui/input';
import type { ComponentSpec, MatrixCell } from '../types';

// Rows: what the field holds. Invalid is the real aria-invalid="true" (D-44), with a value in it.
const FIELD = ['empty', 'filled', 'invalid'] as const;

const PLACEHOLDER = 'Order number';
const VALUE = 'UD-1042';

/** The props both rows share: the real value, the real aria-invalid, the real disabled. */
const fieldProps = (cell: MatrixCell) => ({
  'aria-label': cell.label,
  placeholder: PLACEHOLDER,
  defaultValue: cell.values.field === 'empty' ? undefined : VALUE,
  'aria-invalid': cell.values.field === 'invalid' ? (true as const) : undefined,
  disabled: cell.state === 'disabled',
  // Where the specimen sits: a field takes its parent's width, and a matrix cell has none of its own.
  style: { inlineSize: '10rem' },
});

export default {
  name: 'input',
  title: 'Input',
  group: 'Fields',
  useWhen:
    'One line of text a person types: a name, a number, a search. Give it a label (FieldLabel or aria-label), and mark an error with aria-invalid plus FieldError words, never the border alone.',
  source: 'registry/new-york/ui/input.tsx',
  rules: [
    'Rule 2: a pressed state',
    'Ban 9: no native control outside components/ui',
    'Ban 11: never colour alone',
    'Ban 20: 44px targets on touch',
    'D-44: an invalid field draws its border in --tone-danger-foreground, 3:1',
    'DESIGN.md: a field shows focus as one line, its border in the focus colour (Δ-92, proposed)',
  ],
  axes: [{ name: 'field', label: 'Field', values: FIELD }],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notInMatrix: {
    Pending: 'A field has no pending state: the button that saves it shows the wait (rule 3).',
    'Error words': 'FieldError says what is wrong (ban 11). This matrix shows the field alone, so only the border marks the invalid row.',
  },
  label: 'Order number',
  render: (cell) => <Input {...fieldProps(cell)} />,
  staticTwin: {
    label: 'Static ud-input',
    classes: () => 'ud-input',
    render: (cell) => <input className="ud-input" {...fieldProps(cell)} />,
  },
  measure: ':scope > input',
} satisfies ComponentSpec;
