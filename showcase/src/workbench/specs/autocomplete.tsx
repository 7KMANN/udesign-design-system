import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import { Autocomplete, type Suggestion } from '@/components/ui/autocomplete';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { examplePage, FramedExample, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// v5.1.0 slice C (Δ-270 proposed): a free text with suggestions fetched as one types. Each example
// asks a fake server that answers in 300ms, so the wait, the abort and the answer show as on a real one.

const keep = () => undefined;

const PLACES: Suggestion[] = [
  { value: 'granby-principale', label: '1200 rue Principale', description: 'Granby, QC J2G 8C8' },
  { value: 'montreal-saint-denis', label: '1200 rue Saint-Denis', description: 'Montréal, QC H2X 3J6' },
  { value: 'sherbrooke-king', label: '120 rue King Ouest', description: 'Sherbrooke, QC J1H 1P1' },
  { value: 'quebec-saint-jean', label: '12 rue Saint-Jean', description: 'Québec, QC G1R 1N7' },
  { value: 'bromont-shefford', label: '1200 rue Shefford', description: 'Bromont, QC J2L 1C4' },
  { value: 'laval-concorde', label: '1200 boulevard de la Concorde', description: 'Laval, QC H7G 2E2' },
];

const fold = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

type Server = 'answers' | 'waits' | 'fails' | 'empty';

/** The fake server: every word of the text in the label or the town, in its own order, after 300ms. */
function fakeServer(kind: Server) {
  return (text: string, signal: AbortSignal) =>
    new Promise<readonly Suggestion[]>((resolve, reject) => {
      if (kind === 'waits') return void signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
      const words = fold(text).split(/\s+/).filter(Boolean);
      const timer = window.setTimeout(() => {
        if (kind === 'fails') reject(new Error('Le service d’adresses ne répond pas.'));
        else if (kind === 'empty') resolve([]);
        else resolve(PLACES.filter((place) => words.every((word) => fold(`${place.label} ${place.description}`).includes(word))));
      }, 300);
      signal.addEventListener('abort', () => {
        window.clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      });
    });
}

/** The field: a Field label, the Autocomplete, the place it picked under it. */
function AddressField({ server = 'answers', text = '', open = false, disabled = false }: { server?: Server; text?: string; open?: boolean; disabled?: boolean }) {
  const [value, setValue] = useState(text);
  const [picked, setPicked] = useState<Suggestion | null>(null);
  const id = useId();
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor={id}>Adresse de livraison</FieldLabel>
      <Autocomplete
        id={id}
        lang="fr"
        placeholder="Numéro et rue"
        value={value}
        onValueChange={(next) => {
          setValue(next);
          setPicked(null);
        }}
        onPick={setPicked}
        suggest={fakeServer(server)}
        defaultOpen={open}
        disabled={disabled}
      />
      <FieldDescription data-testid="picked">{picked ? `Lieu choisi : ${picked.description}` : 'Tapez au moins deux caractères.'}</FieldDescription>
    </Field>
  );
}

function InDialog({ width }: { width: number }) {
  return (
    <div className="wbx-stage-page">
      <h1 className="ud-h2">Commande C-2207</h1>
      <p className="text-[var(--muted-foreground)]">La page sous le fond.</p>
      <Dialog open onOpenChange={keep}>
        <DialogContent closeLabel="Fermer" initialFocus={false}>
          <DialogHeader>
            <DialogTitle>Livraison</DialogTitle>
            <DialogDescription>{width < 768 ? 'La liste reste sous le champ, dans la boîte.' : 'La liste reste sous le champ et dépasse la boîte sans être coupée.'}</DialogDescription>
          </DialogHeader>
          <AddressField text="1200 rue" open />
          <DialogFooter>
            <Button variant="secondary">Annuler</Button>
            <Button>Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const framed = (example: string, title: string, height: string, children: ReactNode, width = 1024) => (
  <FramedExample component="autocomplete" example={example} title={title} width={width} height={height}>
    {children}
  </FramedExample>
);

export default examplePage({
  name: 'autocomplete',
  title: 'Autocomplete',
  group: 'Fields',
  useWhen:
    'A free text with suggestions fetched as one types, anchored under the field: an address, a map place, an organization. The text is the value; a suggestion only fills it. A value picked from a known list stays a Combobox (a form) or a Picker (a row, a cell, a peek).',
  source: 'registry/new-york/ui/autocomplete.tsx',
  rules: [
    'Δ-270 (proposed), DESIGN.md "Choosing a select": Autocomplete for a free text with suggestions, Combobox or Picker for a known list',
    'DESIGN.md "Command menu", "Finding": the server is asked 150ms after the last key; the request before is aborted, and only the newest text\'s suggestions show, in the server\'s order',
    'D-79 (proposed): the Combobox\'s surface and options; non-modal and anchored under the field, on a phone too',
    'D-76 (proposed): inside an open Dialog or Sheet the first Escape closes the list only',
    'Rule 3: the wait shows in the list itself ("Recherche…"), and a failure offers "Réessayer" where the list was',
    'Ban 20: 44px targets on touch: the field and the options are --control-height; an option with a second line is 48',
  ],
  states: ['rest', 'focus-visible', 'disabled'],
  notApplicable: (example, state) =>
    example === 'Field' ? null : state === 'rest' ? null : 'An open list is drawn in a frame; the field\'s states are the first row.',
  examples: [
    { name: 'Field', render: (cell) => <AddressField disabled={cell.state === 'disabled'} /> },
    {
      name: 'Open, suggestions',
      render: () =>
        framed(
          'Open, suggestions',
          'Autocomplete, open with the server\'s suggestions',
          '26rem',
          <div className="wbx-stage-page">
            <AddressField text="1200 rue" open />
            <Note>Each suggestion is the address and its town, on a second line. Arrows, then Enter, pick one; Enter alone keeps the typed text.</Note>
          </div>,
        ),
    },
    {
      name: 'Open, searching',
      render: () =>
        framed(
          'Open, searching',
          'Autocomplete, waiting for the server',
          '14rem',
          <div className="wbx-stage-page">
            <AddressField server="waits" text="1200 rue" open />
          </div>,
        ),
    },
    {
      name: 'Open, failed',
      render: () =>
        framed(
          'Open, failed',
          'Autocomplete, the request failed',
          '14rem',
          <div className="wbx-stage-page">
            <AddressField server="fails" text="1200 rue" open />
            <Note>The failure is said politely to a screen reader. "Réessayer" is a row the arrows reach, with the focus kept in the field; it asks again at once.</Note>
          </div>,
        ),
    },
    {
      name: 'Open, no suggestions',
      render: () =>
        framed(
          'Open, no suggestions',
          'Autocomplete, the server found nothing',
          '14rem',
          <div className="wbx-stage-page">
            <AddressField server="empty" text="1200 rue Inconnue" open />
          </div>,
        ),
    },
    {
      name: 'In a dialog',
      render: () => framed('In a dialog', 'Autocomplete, open inside an open dialog', '34rem', <InDialog width={1024} />),
    },
    {
      name: 'Phone, 375px, in a dialog',
      render: () => framed('Phone, 375px, in a dialog', 'Autocomplete, open inside a dialog at 375px', '40rem', <InDialog width={375} />, 375),
    },
  ],
  notInMatrix: {
    'Static twin': 'None ships: suggestions fetched as one types need script. A static form uses a plain ud-input (tests/component-css.test.mjs).',
    Hover: 'The field is an Input, which has no hover of its own; an option\'s hover and pressed steps are the Combobox\'s, shown in its frames.',
  },
}) satisfies ComponentSpec;
