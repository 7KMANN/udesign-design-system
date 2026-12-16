import { useId } from 'react';
import { ChoiceGroup } from '@/components/ui/choice-group';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet, FieldTitle } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { examplePage } from '../example-kit';
import type { ComponentSpec } from '../types';

type Kind = 'plain' | 'description' | 'invalid' | 'disabled' | 'textarea';

// One field per example. The matrix draws each example once per quadrant, so ids come from useId.
function FieldExample({ kind }: { kind: Kind }) {
  const id = useId();
  const help = `${id}-help`;
  const error = `${id}-error`;
  if (kind === 'textarea') {
    return (
      <Field className="max-w-sm">
        <FieldLabel htmlFor={id}>Notes</FieldLabel>
        <Textarea id={id} placeholder="Add notes" />
      </Field>
    );
  }
  if (kind === 'disabled') {
    return (
      <Field className="max-w-sm">
        <FieldLabel htmlFor={id}>Order number</FieldLabel>
        <Input id={id} disabled defaultValue="UD-1042" aria-describedby={help} />
        <FieldDescription id={help}>Set when the quote is approved.</FieldDescription>
      </Field>
    );
  }
  return (
    <Field className="max-w-sm">
      <FieldLabel htmlFor={id}>Display name</FieldLabel>
      <Input
        id={id}
        placeholder={kind === 'plain' ? 'Club exemple' : undefined}
        defaultValue={kind === 'plain' ? undefined : kind === 'invalid' ? 'Sample record' : 'Club exemple'}
        aria-invalid={kind === 'invalid' ? 'true' : undefined}
        aria-describedby={kind === 'invalid' ? `${help} ${error}` : kind === 'description' ? help : undefined}
      />
      {kind !== 'plain' && <FieldDescription id={help}>Use a recognizable name.</FieldDescription>}
      {/* Copied from the System matrix: the field says what is wrong in words, not in red alone. */}
      {kind === 'invalid' && <FieldError id={error}>Example connected error message.</FieldError>}
    </Field>
  );
}

type SetKind = 'heading' | 'label' | 'disabled';

// Δ-246: a group of fields under a legend. The heading legend sits --space-4 above what it heads and
// its description --space-2 under it; the label legend --space-2 above, as a label over its control.
function SetExample({ kind }: { kind: SetKind }) {
  const id = useId();
  return (
    <FieldSet className="max-w-sm" disabled={kind === 'disabled'}>
      <FieldLegend variant={kind === 'label' ? 'label' : 'legend'}>{kind === 'label' ? 'Pickup point' : 'Delivery address'}</FieldLegend>
      {kind === 'label' ? null : <FieldDescription>Where the order goes.</FieldDescription>}
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor={`${id}-street`}>Street</FieldLabel>
          <Input id={`${id}-street`} defaultValue="12 Sample Street" />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-city`}>City</FieldLabel>
          <Input id={`${id}-city`} defaultValue="Montréal" />
        </Field>
      </FieldGroup>
    </FieldSet>
  );
}

// Δ-246: a group of controls that one <label> cannot name points at the FieldTitle by id.
function TitleExample() {
  const id = useId();
  return (
    <Field className="max-w-sm">
      <FieldTitle id={`${id}-title`}>Decoration</FieldTitle>
      <ChoiceGroup
        aria-labelledby={`${id}-title`}
        choices={[
          { value: 'embroidery', label: 'Embroidery' },
          { value: 'dtf', label: 'DTF print' },
        ]}
        defaultValue="embroidery"
      />
    </Field>
  );
}

export default examplePage({
  name: 'field',
  title: 'Field',
  group: 'Fields',
  useWhen:
    'A label, its control, a line of help and the error, stacked --space-2 apart. Use it around every Input, Textarea, Select or NativeSelect that needs a visible label, with the help and the error tied to the control by id. Group related fields in a FieldSet under a FieldLegend, stack them with FieldGroup, and name a group of controls that one label cannot with FieldTitle.',
  source: 'registry/new-york/ui/field.tsx',
  rules: [
    'D-44, DESIGN.md "Interaction states": "FieldError says what is wrong, so the colour is never the only signal (ban 11)."',
    'DESIGN.md "Contrast and accessibility": "Form fields require programmatic labels and clear error relationships."',
    'DESIGN.md "Layout": "A label and its control, and a title and its description, sit --space-2 apart"',
    'DESIGN.md "Layout": "a heading and what it heads, and the blocks of a section, --space-4"',
    'D-48: FieldError is role="alert" by default: its appearance is the news',
    'Δ-246 (proposed): FieldSet, FieldLegend, FieldGroup and FieldTitle, with shadcn\'s names and props',
  ],
  examples: [
    { name: 'Label and control', render: () => <FieldExample kind="plain" /> },
    { name: 'With a description', render: () => <FieldExample kind="description" /> },
    { name: 'Invalid, with its error', render: () => <FieldExample kind="invalid" /> },
    { name: 'Disabled control', render: () => <FieldExample kind="disabled" /> },
    { name: 'With a textarea', render: () => <FieldExample kind="textarea" /> },
    { name: 'A set under a legend', render: () => <SetExample kind="heading" /> },
    { name: 'A legend as a label', render: () => <SetExample kind="label" /> },
    { name: 'A disabled set', render: () => <SetExample kind="disabled" /> },
    { name: 'A title for a group of controls', render: () => <TitleExample /> },
  ],
  notInMatrix: {
    'Static twin': 'None ships: no generator wrote a label, hint and error group; .ud-label covers the label, and a static page groups fields in a plain fieldset and legend.',
  },
}) satisfies ComponentSpec;
