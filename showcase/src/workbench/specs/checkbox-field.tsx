import type { ReactNode } from 'react';
import { CheckboxField } from '@/components/ui/checkbox-field';
import type { ComponentSpec } from '../types';

// v5.2.0 Q-06 (ECH-527): a checkbox and its words on one line, the React twin of the static
// ud-checkbox-field, as udStatic.markup.checkbox writes it with a label. "Some" is a property HTML
// cannot write; dist/ud-static.js sets it from data-indeterminate, and the ref does the same here.
const CHECKED = ['unchecked', 'checked', 'indeterminate'] as const;
type Checked = (typeof CHECKED)[number];
const VALUE = { unchecked: false, checked: true, indeterminate: 'indeterminate' } as const;

const StaticField = ({ label, checked, disabled }: { label: string; checked: Checked; disabled: boolean }) => (
  <label className="ud-checkbox-field">
    <input
      className="ud-checkbox"
      type="checkbox"
      defaultChecked={checked === 'checked'}
      disabled={disabled}
      data-indeterminate={checked === 'indeterminate' ? 'true' : undefined}
      ref={(input) => {
        if (input) input.indeterminate = checked === 'indeterminate';
      }}
    />
    <span>{label}</span>
  </label>
);

// Text above the lines, at the column's edge: each box starts where the words above start.
const Column = ({ children }: { children: ReactNode }) => (
  <div className="grid justify-items-start gap-1 p-4">
    <p className="m-0 text-[length:var(--text-sm,0.875rem)] text-[var(--muted-foreground)]">Décoration</p>
    {children}
  </div>
);

export default {
  name: 'checkbox-field',
  title: 'Checkbox field',
  group: 'Fields',
  useWhen:
    'A checkbox with its words beside it, the whole line the press: a form option, a setting, a filter. A box with no words (a row or a column of rows) keeps Checkbox and an aria-label.',
  source: 'registry/new-york/ui/checkbox-field.tsx',
  rules: [
    'v5.2.0 Q-06: the box lines up with the text above it, its 44px target pulled out on the start side; the words sit --space-2 after the box',
    'The whole line is the press: it hovers and presses the box; the ring goes round the 20px square',
    'v5.2.0 P-01 (amends D-84): a ticked box is ink, never the accent',
    'Ban 9: no native checkbox outside components/ui; the static line wears ud-checkbox-field',
    'Ban 20: 44px targets on touch',
  ],
  axes: [{ name: 'checked', label: 'Checked', values: CHECKED }],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notInMatrix: {
    Pending: 'A checkbox has no pending state: what it saves shows the wait.',
  },
  label: 'Afficher hors filtre',
  render: (cell) => (
    <CheckboxField defaultChecked={VALUE[cell.values.checked as Checked]} disabled={cell.state === 'disabled'}>
      {cell.label}
    </CheckboxField>
  ),
  staticTwin: {
    label: 'Static ud-checkbox-field',
    classes: () => 'ud-checkbox-field',
    render: (cell) => <StaticField label={cell.label} checked={cell.values.checked as Checked} disabled={cell.state === 'disabled'} />,
  },
  measure: ':scope > label',
  blocks: [
    {
      id: 'column',
      title: 'Lined up with the text above',
      note: 'Each box starts where the words above it start; its target reaches into the padding. React, then static.',
      render: () => (
        <div className="flex flex-wrap gap-8">
          <Column>
            <CheckboxField name="decoration" value="broderie" defaultChecked>
              Broderie
            </CheckboxField>
            <CheckboxField name="decoration" value="dtf">
              Impression DTF
            </CheckboxField>
            <CheckboxField name="decoration" value="ecusson">
              Écusson
            </CheckboxField>
          </Column>
          <Column>
            <StaticField label="Broderie" checked="checked" disabled={false} />
            <StaticField label="Impression DTF" checked="unchecked" disabled={false} />
            <StaticField label="Écusson" checked="unchecked" disabled={false} />
          </Column>
        </div>
      ),
    },
  ],
} satisfies ComponentSpec;
