import { ChoiceGroup, type Choice, type ChoiceGroupProps } from '@/components/ui/choice-group';
import { markup as staticChoiceGroup } from '../../../../js/static/choice-group';
import { Markup } from '../example-kit';
import type { ComponentSpec, MatrixCell } from '../types';

// Rows: the real state of one choice. Blocks: the three variants. Each cell is a group of one
// choice, so the forced state lands on that choice alone. The Disabled column is the group's own
// disabled, which holds a chosen choice where it is (a group whose choice is saving).
const CHOICE = ['chosen', 'not chosen', 'unavailable'] as const;
const VARIANTS = ['button', 'swatch', 'rows', 'segmented'] as const satisfies readonly NonNullable<ChoiceGroupProps['variant']>[];

const choiceFor = (cell: MatrixCell): Choice => ({
  value: 'm',
  label: cell.label,
  disabled: cell.values.choice === 'unavailable',
  // design-ok: a product colour, the swatch's own data (ban 3 allows it).
  swatch: cell.values.variant === 'swatch' ? '#1f2a44' : undefined,
  detail: cell.values.variant === 'rows' ? '$0.00' : undefined,
  // Δ-271 (proposed): a row's second line, quiet, under the label; the other variants take none.
  description: cell.values.variant === 'rows' ? 'Logo on the chest' : undefined,
});

export default {
  name: 'choice-group',
  title: 'ChoiceGroup',
  group: 'Fields',
  useWhen:
    "One choice from a few short options read at a glance: a garment's sizes, a product's options, its colours as swatches. Options chosen by what each carries, such as a price, are rows. Two to five views or modes in a toolbar (a list's scope, list or table) are segmented. A list past a dozen or so is a select; several choices at once are a ToggleGroup.",
  source: 'registry/new-york/ui/choice-group.tsx',
  rules: [
    'Rule 2: a pressed state',
    'Ban 11: never colour alone',
    'Ban 16: no control without a pressed state',
    'Ban 20: 44px targets on touch',
    'D-49: a few short options as buttons',
    'D-59: options chosen by their detail are rows',
    'Δ-271 (proposed): a row may carry a quiet second line under its label, which describes its radio',
    'D-93 (proposed, amends D-49): a few views or modes in a toolbar are segmented; the knob does not slide',
    'D-83 (proposed): the static ud-choice-group runs the same choice-group-core.ts',
    'DESIGN.md Interaction states: selected is more than a colour shift',
  ],
  axes: [
    { name: 'choice', label: 'Choice', values: CHOICE },
    { name: 'variant', label: 'Variant', values: VARIANTS },
  ],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notInMatrix: {
    Pending: 'A choice that saves holds the group with its disabled: the Disabled column.',
    'Static keys': 'The static row is the markup udStatic.markup.choiceGroup writes, unmounted here: dist/ud-static.js gives it the one Tab stop and the arrow keys (examples/static-catalog.html, tests/static-build.test.mjs).',
  },
  label: 'Medium',
  render: (cell) => (
    <ChoiceGroup
      aria-label="Size"
      variant={cell.values.variant as ChoiceGroupProps['variant']}
      choices={[choiceFor(cell)]}
      value={cell.values.choice === 'chosen' ? 'm' : null}
      disabled={cell.state === 'disabled'}
      // Rows size as a block does, to their parent: a row's width, so the label and its detail share a line.
      style={cell.values.variant === 'rows' ? { inlineSize: '14rem' } : undefined}
    />
  ),
  staticTwin: {
    label: 'Static ud-choice-group',
    // The block's caption names the variant (data-variant); a longer label would widen the first column.
    classes: () => 'ud-choice-group',
    render: (cell) => {
      const choice = choiceFor(cell);
      // Rows size to their parent, as the React row's 14rem: a row's width, so the label and its detail share a line.
      return (
        <Markup
          style={cell.values.variant === 'rows' ? { inlineSize: '14rem' } : undefined}
          html={staticChoiceGroup({
            label: 'Size',
            lang: 'en',
            variant: cell.values.variant as ChoiceGroupProps['variant'],
            choices: [{ value: choice.value, label: String(choice.label), disabled: choice.disabled, swatch: choice.swatch, detail: choice.detail === undefined ? undefined : String(choice.detail), description: choice.description === undefined ? undefined : String(choice.description) }],
            value: cell.values.choice === 'chosen' ? 'm' : null,
            disabled: cell.state === 'disabled',
          })}
        />
      );
    },
  },
  measure: '[role="radio"]',
} satisfies ComponentSpec;
