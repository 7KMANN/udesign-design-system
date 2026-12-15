import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { EditableText } from '@/components/ui/editable-text';
import { Property, PropertyList } from '@/components/ui/property-list';
import { examplePage, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// Wave 4 slice 4 (W4-22, D-97 proposed): a text changed where it shows. Kaleb, undo: "Apply now, 8s
// Annuler toast (Recommended)". The rows that show a state the person reaches by typing (pending,
// invalid) drive the real component once on mount: they type into its field and leave it, without
// taking the page's focus. No static twin: editing in place needs script (tests/component-css.test.mjs
// MIRROR), so a static page edits in a form.

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The page keeps the value, as a product does. */
function Live({
  initial,
  refuse,
  slow,
  undo,
  ...props
}: Omit<ComponentProps<typeof EditableText>, 'value' | 'onCommit' | 'undo'> & {
  initial: string;
  refuse?: string;
  slow?: boolean;
  /** The undo toast's title, before the new value. */
  undo?: string;
}) {
  const [value, setValue] = useState(initial);
  return (
    <EditableText
      {...props}
      value={value}
      undo={undo ? { label: (next) => `${undo}: ${next}` } : undefined}
      onCommit={async (next) => {
        if (slow || refuse) await wait(1200);
        if (refuse) throw new Error(refuse);
        setValue(next);
      }}
    />
  );
}

/** Types into the field once on mount and leaves it, as a person would; the page's focus stays put. */
function Driven({ text, ...props }: ComponentProps<typeof EditableText> & { text: string }) {
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const field = box.current?.querySelector<HTMLInputElement>('[data-slot="editable-text-control"]');
    if (!field) return;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(field, text);
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
  }, [text]);
  return (
    <span ref={box} style={{ display: 'block' }}>
      <EditableText {...props} />
    </span>
  );
}

const never = () => new Promise<void>(() => {});

export default examplePage({
  name: 'editable-text',
  title: 'EditableText',
  group: 'Fields',
  useWhen:
    'A text a person changes where it shows, such as a record\'s title or its next step. A click, Enter or F2 edits; Enter saves, Escape puts it back, Tab saves and moves on. Inside a Property it is named by the label. A form of several fields that save together is a Field form, not this.',
  source: 'registry/new-york/ui/editable-text.tsx',
  rules: [
    'D-97 (proposed): the edit model; Kaleb, Q3: "Apply now, 8s Annuler toast (Recommended)"',
    'Ban 15: the new value shows at once, with a Spinner and aria-busy until the save settles',
    'A refusal puts the old value back and says why in an error toast; the focus returns to the value',
    'Rule 2: the value hovers, presses and shows its focus ring like a ghost control',
    'Not in core: it fires toasts (sonner)',
  ],
  states: ['rest', 'hover', 'pressed', 'focus-visible'],
  notApplicable: (example, state) =>
    state !== 'rest' && ['Editing', 'Pending', 'Invalid, required and empty', 'Editing, several lines'].includes(example)
      ? 'This example shows a state reached by typing; the value at rest is in the first rows.'
      : null,
  examples: [
    {
      name: 'Idle, a title',
      render: () => (
        <h2 style={{ margin: 0, fontSize: 'var(--text-h2)' }}>
          <Live label="Title" initial="Tuques brodées, Club de ski Orford" required undo="Title" />
        </h2>
      ),
    },
    {
      name: 'Idle, in a property',
      render: () => (
        <PropertyList style={{ maxWidth: '18.5rem' }}>
          <Property label="Next step">
            <Live initial="Send the proof to Maya" undo="Next step" />
          </Property>
          <Property label="Note to the press">
            <Live initial="" placeholder="Add a note" />
          </Property>
        </PropertyList>
      ),
    },
    {
      name: 'Editing',
      render: () => <EditableText label="Title" value="Tuques brodées, Club de ski Orford" defaultEditing onCommit={() => {}} />,
    },
    {
      name: 'Editing, several lines',
      render: () => (
        <EditableText
          label="Note"
          multiline
          rows={3}
          value={'Logo on the left chest, 9 cm.\nThread: Madeira 1800.'}
          defaultEditing
          onCommit={() => {}}
        />
      ),
    },
    {
      name: 'Pending',
      render: () => <Driven label="Title" value="Tuques brodées" defaultEditing onCommit={never} text="Tuques brodées, 24 pièces" />,
    },
    {
      name: 'Invalid, required and empty',
      render: () => <Driven label="Title" value="Tuques brodées" required defaultEditing onCommit={() => {}} text="" />,
    },
    {
      name: 'Refused',
      render: () => (
        <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <Live label="Client code" initial="ORF-114" refuse="This code belongs to another client." />
          <Note>Change it and press Enter: the save is refused, the old value comes back and an error toast says why.</Note>
        </div>
      ),
    },
    {
      name: 'With the undo toast',
      render: () => (
        <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <Live label="Title" initial="Polos, Garage Lessard" undo="Title" slow />
          <Note>Change it and press Enter: the Spinner shows while it saves, then Undo for 8s, and Ctrl or Cmd+Z after.</Note>
        </div>
      ),
    },
    {
      name: 'In French',
      render: () => (
        <div lang="fr">
          <Live label="Titre" initial="Casquettes, Brasserie du Lac" required undo="Titre" />
        </div>
      ),
    },
    {
      name: 'Disabled',
      render: () => <EditableText label="Title" value="Archived order" disabled onCommit={() => {}} />,
    },
  ],
  measure: '[data-slot="editable-text"]',
}) satisfies ComponentSpec;
