import { NativeSelect } from '@/components/ui/native-select';
import type { ComponentSpec } from '../types';

// Rows: nothing chosen yet (the empty first option), a choice, and the real aria-invalid="true".
const FIELD = ['empty', 'chosen', 'invalid'] as const;

export default {
  name: 'native-select',
  title: 'NativeSelect',
  group: 'Fields',
  useWhen:
    "The platform's own select, dressed as SelectTrigger. Choose it over Select for a long list, a dense grid of many selects, or a phone, where the system picker serves better (DESIGN.md \"Choosing a select\").",
  source: 'registry/new-york/ui/native-select.tsx',
  rules: [
    'Rule 2: a pressed state',
    'Ban 9: no native select outside components/ui',
    'Ban 11: never colour alone',
    'Ban 20: 44px targets on touch',
    'D-44: an invalid field draws its border in --tone-danger-foreground, 3:1',
    'DESIGN.md: a select answers hover with --interactive-hover',
  ],
  axes: [{ name: 'field', label: 'Field', values: FIELD }],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notInMatrix: {
    Pending: 'A field has no pending state: the button that saves it shows the wait (rule 3).',
    Open: 'The platform draws the open list, outside the page: a matrix cannot hold it.',
    'Static row': 'No ud-native-select ships: no static page has needed a select yet (FUTURE-WORK.md).',
  },
  label: 'Garment size',
  render: (cell) => (
    <NativeSelect
      aria-label={cell.label}
      defaultValue={cell.values.field === 'empty' ? '' : 'm'}
      aria-invalid={cell.values.field === 'invalid' ? true : undefined}
      disabled={cell.state === 'disabled'}
      // Where the specimen sits: the wrapper takes its parent's width, and a matrix cell has none.
      style={{ inlineSize: '10rem' }}
    >
      <option value="">Choose a size</option>
      <option value="s">Small</option>
      <option value="m">Medium</option>
      <option value="l">Large</option>
    </NativeSelect>
  ),
  measure: ':scope > [data-slot="native-select"]',
} satisfies ComponentSpec;
