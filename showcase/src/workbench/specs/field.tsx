import { useId } from 'react';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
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

export default examplePage({
  name: 'field',
  title: 'Field',
  group: 'Fields',
  useWhen:
    'A label, its control, a line of help and the error, stacked --space-2 apart. Use it around every Input, Textarea, Select or NativeSelect that needs a visible label, with the help and the error tied to the control by id.',
  source: 'registry/new-york/ui/field.tsx',
  rules: [
    'D-44, DESIGN.md "Interaction states": "FieldError says what is wrong, so the colour is never the only signal (ban 11)."',
    'DESIGN.md "Contrast and accessibility": "Form fields require programmatic labels and clear error relationships."',
    'DESIGN.md "Layout": "A label and its control, and a title and its description, sit --space-2 apart"',
    'D-48: FieldError is role="alert" by default: its appearance is the news',
  ],
  examples: [
    { name: 'Label and control', render: () => <FieldExample kind="plain" /> },
    { name: 'With a description', render: () => <FieldExample kind="description" /> },
    { name: 'Invalid, with its error', render: () => <FieldExample kind="invalid" /> },
    { name: 'Disabled control', render: () => <FieldExample kind="disabled" /> },
    { name: 'With a textarea', render: () => <FieldExample kind="textarea" /> },
  ],
  notInMatrix: {
    'Static twin': 'None ships: no generator wrote a label, hint and error group; .ud-label covers the label.',
  },
}) satisfies ComponentSpec;
