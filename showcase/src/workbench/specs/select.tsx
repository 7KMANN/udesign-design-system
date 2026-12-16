import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { selectCompare } from '../overlay-compare';
import type { ComponentSpec } from '../types';

// Rows: nothing chosen yet (the placeholder), a choice, and the real aria-invalid="true".
const FIELD = ['empty', 'chosen', 'invalid'] as const;

export default {
  name: 'select',
  title: 'Select',
  group: 'Fields',
  useWhen:
    'One choice from a short list, opened in a menu the page draws (Base UI since v5.0.0). The matrix shows its trigger, the part that sits on the screen; NativeSelect is the choice for a long list or a phone (DESIGN.md "Choosing a select").',
  source: 'registry/new-york/ui/select.tsx',
  rules: [
    'Rule 2: a pressed state',
    'Ban 11: never colour alone',
    'Ban 20: 44px targets on touch',
    'D-44: an invalid field draws its border in --tone-danger-foreground, 3:1',
    'D-45: the open list restyles body alone',
    'DESIGN.md: a select answers hover with --interactive-hover',
  ],
  axes: [{ name: 'field', label: 'Field', values: FIELD }],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notInMatrix: {
    Pending: 'A field has no pending state: the button that saves it shows the wait (rule 3).',
    Open: 'The open list (SelectContent, SelectItem) portals to the page body unless SelectContent\'s container prop names another element (W0-07): workbench step 9 shows it in frames.',
    'Static row': 'No static select ships: Base UI behaviour, and a native select is ban 9 (tests/component-css.test.mjs).',
  },
  label: 'Garment size',
  render: (cell) => (
    <Select defaultValue={cell.values.field === 'empty' ? undefined : 'm'} disabled={cell.state === 'disabled'}>
      <SelectTrigger
        aria-label={cell.label}
        aria-invalid={cell.values.field === 'invalid' ? true : undefined}
        // Where the specimen sits: the trigger takes its parent's width, and a matrix cell has none.
        style={{ inlineSize: '10rem' }}
      >
        <SelectValue placeholder="Choose a size" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="s">Small</SelectItem>
        <SelectItem value="m">Medium</SelectItem>
        <SelectItem value="l">Large</SelectItem>
      </SelectContent>
    </Select>
  ),
  measure: ':scope > button',
  blocks: [selectCompare],
} satisfies ComponentSpec;
