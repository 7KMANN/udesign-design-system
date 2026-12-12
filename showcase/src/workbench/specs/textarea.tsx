import { Textarea } from '@/components/ui/textarea';
import type { ComponentSpec, MatrixCell } from '../types';

// Rows: what the field holds. Invalid is the real aria-invalid="true" (D-44), with a value in it.
// One line is rows={1}: as tall as an Input (W1-22).
const FIELD = ['empty', 'filled', 'one line', 'invalid'] as const;

const PLACEHOLDER = 'Notes for the shop';
const VALUE = 'Left chest, 3 inches wide. Thread to match the logo.';
const SHORT = 'Left chest';

const fieldProps = (cell: MatrixCell) => ({
  'aria-label': cell.label,
  placeholder: PLACEHOLDER,
  defaultValue: cell.values.field === 'empty' ? undefined : cell.values.field === 'one line' ? SHORT : VALUE,
  'aria-invalid': cell.values.field === 'invalid' ? (true as const) : undefined,
  disabled: cell.state === 'disabled',
  rows: cell.values.field === 'one line' ? 1 : 3,
  // Where the specimen sits: a field takes its parent's width, and a matrix cell has none of its own.
  style: { inlineSize: '12rem' },
});

export default {
  name: 'textarea',
  title: 'Textarea',
  group: 'Fields',
  useWhen:
    'Several lines of text a person types: notes, a message. It follows Input in every state; give it a label, and mark an error with aria-invalid plus FieldError words.',
  source: 'registry/new-york/ui/textarea.tsx',
  rules: [
    'Rule 2: a pressed state',
    'Ban 11: never colour alone',
    'D-44: an invalid field draws its border in --tone-danger-foreground, 3:1',
    'DESIGN.md: a field shows focus as one line, its border in the focus colour (Δ-92, proposed)',
    'D-69: one line is as tall as an Input',
  ],
  axes: [{ name: 'field', label: 'Field', values: FIELD }],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notInMatrix: {
    Pending: 'A field has no pending state: the button that saves it shows the wait (rule 3).',
    'Error words': 'FieldError says what is wrong (ban 11). This matrix shows the field alone, so only the border marks the invalid row.',
  },
  label: 'Notes',
  render: (cell) => <Textarea {...fieldProps(cell)} />,
  staticTwin: {
    label: 'Static ud-input on a textarea',
    classes: () => 'textarea.ud-input',
    render: (cell) => <textarea className="ud-input" {...fieldProps(cell)} />,
  },
  measure: ':scope > textarea',
} satisfies ComponentSpec;
