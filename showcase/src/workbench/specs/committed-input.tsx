import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { CommittedInput } from '@/components/ui/committed-input';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { examplePage, FramedExample, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// v5.1.0 (committed-field, Δ-267, proposed): an always-open field that saves on blur or Enter, never
// while typing, and only when the value changed. GlobalVision wrote it 14 times (DS-GAP:
// committed-input), the status page once. Every example is live: type, then Tab or Enter; Escape puts
// the value back. The rows that show a state reached by typing (pending, invalid, refused) drive the
// real component once on mount: they type into its field and leave it, without taking the page's
// focus. No static twin: saving on blur needs script (tests/component-css.test.mjs MIRROR); a static
// page posts a form.

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const never = () => new Promise<void>(() => {});

type Figure = number | null;

/** A labelled field whose page keeps the value, as a product does. Saves after 400ms; nothing leaves the page. */
function LiveText({ label, initial, help }: { label: string; initial: string; help?: string }) {
  const id = useId();
  const [value, setValue] = useState(initial);
  return (
    <Field lang="fr">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <CommittedInput
        id={id}
        value={value}
        onCommit={async (next) => {
          await wait(400);
          setValue(next);
        }}
        aria-describedby={help ? `${id}-help` : undefined}
      />
      {help ? <FieldDescription id={`${id}-help`}>{help}</FieldDescription> : null}
    </Field>
  );
}

function LiveFigure({
  label,
  initial,
  kind,
  decimals,
  lang,
  refuse,
}: {
  label: string;
  initial: Figure;
  kind: 'number' | 'money';
  decimals?: 2 | 3;
  lang?: 'fr' | 'en';
  /** Every save is refused after 1.2s with this reason. */
  refuse?: string;
}) {
  const id = useId();
  const [value, setValue] = useState<Figure>(initial);
  return (
    <Field lang={lang ?? 'fr'}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <CommittedInput
        id={id}
        kind={kind}
        decimals={decimals}
        lang={lang}
        value={value}
        onCommit={async (next) => {
          await wait(refuse ? 1200 : 400);
          if (refuse) throw new Error(refuse);
          setValue(next);
        }}
      />
    </Field>
  );
}

/** A margin the page keeps whole and at 90 at most; onCommit hands back the figure it kept (Q-14). */
function KeptMargin({ id }: { id: string }) {
  const [value, setValue] = useState<Figure>(90);
  return (
    <CommittedInput
      id={id}
      kind="number"
      value={value}
      onCommit={async (next) => {
        await wait(400);
        const kept = next === null ? null : Math.min(Math.round(next), 90);
        setValue(kept);
        return kept;
      }}
    />
  );
}

/** Types into the field once on mount and leaves it, as a person would; the page's focus stays put. */
function Driven({ text, children }: { text: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const typed = useRef(false);
  useEffect(() => {
    if (typed.current) return;
    typed.current = true;
    const field = box.current?.querySelector<HTMLInputElement>('[data-slot="committed-input-control"]');
    if (!field) return;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(field, text);
    field.dispatchEvent(new Event('input', { bubbles: true }));
    setTimeout(() => field.dispatchEvent(new FocusEvent('focusout', { bubbles: true })), 0);
  }, [text]);
  return <div ref={box}>{children}</div>;
}

/** A field and its label, with an id of its own in each quadrant. */
function Labelled({ label, lang = 'fr', children }: { label: string; lang?: 'fr' | 'en'; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <Field lang={lang}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {children(id)}
    </Field>
  );
}

/** A driven field in a Field, with its label. */
function DrivenField({ label, text, lang, children }: { label: string; text: string; lang?: 'fr' | 'en'; children: (id: string) => ReactNode }) {
  return (
    <Driven text={text}>
      <Labelled label={label} lang={lang}>
        {children}
      </Labelled>
    </Driven>
  );
}

const column = { display: 'grid', gap: 'var(--space-4)', maxWidth: '18rem' } as const;

export default examplePage({
  name: 'committed-input',
  title: 'CommittedInput',
  group: 'Fields',
  useWhen:
    'One value on a page that saves by itself when the person leaves the field or presses Enter: a setting, a unit cost, a note. Never while typing, and only when it changed; Escape puts it back. A value shown as text and edited on a click is EditableText; lines of figures are EditGrid; several fields that save together are a form with one save button.',
  source: 'registry/new-york/ui/committed-input.tsx',
  rules: [
    'Δ-267 (proposed): saves on blur or Enter, never while typing, only when changed; in core',
    'Figures read in French and English ("12.50", "1 234,567", "$12.50"); money rounds to its decimals as a person does (1,005 to 1,01); "12,5" against 12.5 saves nothing',
    'Q-14 (v5.2.0, proposed): onCommit may return, or resolve to, the value the page kept, and the field shows it',
    'Ban 15: a save shows its new value at once, with a Spinner at the field’s end and aria-busy; the Spinner’s room is always kept, so nothing moves',
    'A refusal puts the value back and says why under the field, as an alert; an unreadable figure keeps the text, aria-invalid, and says "Entrez un nombre."',
    'Ban 20: 44px on touch, the Input’s',
    'D-43: 16px text under 768px, so iOS does not zoom the field',
  ],
  states: ['rest'],
  examples: [
    {
      name: 'Text',
      render: () => (
        <div style={column}>
          <LiveText label="Couleur du fil" initial="Madeira 1800, marine" help="Enregistré quand vous quittez le champ." />
        </div>
      ),
    },
    {
      name: 'Number and money',
      render: () => (
        <div style={column}>
          <LiveFigure label="Quantité" kind="number" initial={24} />
          <LiveFigure label="Prix unitaire" kind="money" initial={12.5} />
          <Note>Type 12.50, $12.50 or 12,5 and leave the field: the same figure, nothing saves. Type 1,005: it saves 1,01.</Note>
        </div>
      ),
    },
    {
      name: 'Money, three decimals',
      render: () => (
        <div style={column}>
          <LiveFigure label="Coût unitaire, fil par 1 000 points" kind="money" decimals={3} initial={0.035} />
          <Note>decimals: 3 starts the field at 0,035 and saves 0,035; at two it would save 0,04.</Note>
        </div>
      ),
    },
    {
      // v5.2.0 (Q-14): onCommit hands back the figure the page kept, and the field shows it.
      name: 'The page keeps another figure',
      render: () => (
        <div style={column}>
          <DrivenField label="Marge (%)" text="95">
            {(id) => <KeptMargin id={id} />}
          </DrivenField>
          <Note>The margin stops at 90 and is a whole figure: 95 was typed and the field shows the 90 the page kept. Type 42,6 and leave: it shows 43.</Note>
        </div>
      ),
    },
    {
      name: 'Pending',
      render: () => (
        <div style={column}>
          <DrivenField label="Prix unitaire" text="14,25">
            {(id) => <CommittedInput id={id} kind="money" value={12.5} onCommit={never} />}
          </DrivenField>
          <Note>The save never ends: the new value stays with a Spinner at the field’s end and aria-busy; the field is read only until it settles.</Note>
        </div>
      ),
    },
    {
      name: 'Invalid figure',
      render: () => (
        <div style={column}>
          <DrivenField label="Prix unitaire" text="douze">
            {(id) => <CommittedInput id={id} kind="money" value={12.5} onCommit={() => {}} />}
          </DrivenField>
        </div>
      ),
    },
    {
      name: 'Refused',
      render: () => (
        <div style={column}>
          <DrivenField label="Prix unitaire" text="13">
            {(id) => <CommittedInput id={id} kind="money" value={12.5} onCommit={() => Promise.reject(new Error('Verrouillée par Maya.'))} />}
          </DrivenField>
          <LiveFigure label="Rabais" kind="money" initial={5} refuse="La soumission est déjà envoyée." />
          <Note>The first was refused: 12,50 came back and the line says why. Change the second and press Enter: it is refused after 1.2s.</Note>
        </div>
      ),
    },
    {
      name: 'In English',
      render: () => (
        <div lang="en" style={column}>
          <LiveFigure label="Unit cost" kind="money" decimals={3} lang="en" initial={1234.5} />
          <DrivenField label="Quantity" text="twelve" lang="en">
            {(id) => <CommittedInput id={id} kind="number" lang="en" value={24} onCommit={() => {}} />}
          </DrivenField>
        </div>
      ),
    },
    {
      name: 'Disabled',
      render: () => (
        <div style={column}>
          <Labelled label="Prix unitaire">{(id) => <CommittedInput id={id} kind="money" value={12.5} onCommit={() => {}} disabled />}</Labelled>
        </div>
      ),
    },
    {
      name: 'Phone, 375px',
      render: () => (
        <FramedExample component="committed-input" example="Phone, 375px" title="CommittedInput at 375px" width={375} height="15rem">
          <div className="p-4" style={{ display: 'grid', gap: 'var(--space-4)' }}>
            <LiveFigure label="Prix unitaire" kind="money" initial={12.5} />
            <LiveText label="Couleur du fil" initial="Madeira 1800, marine" />
          </div>
        </FramedExample>
      ),
    },
  ],
  notInMatrix: {
    'Static twin': 'Saving on blur needs script: a static page posts a form of ud-input fields with one save button.',
    'Hover, pressed, focus': 'The field is the Input: its hover, its focus line and its invalid border are the Input page’s, live here.',
  },
  measure: '[data-slot="committed-input"]',
}) satisfies ComponentSpec;
