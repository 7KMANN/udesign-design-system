import { useState } from 'react';
import { EditableText } from '@/components/ui/editable-text';
import { Picker } from '@/components/ui/picker';
import { Property, PropertyFoot, PropertyGroup, PropertyList } from '@/components/ui/property-list';
import { toast } from '@/components/ui/toaster';
import { examplePage, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// Wave 4 slice 4 (W4-23, D-97 proposed): a record's properties, each label over the value a person
// changes in place. A picked value applies at once, with Undo for 8s (Kaleb, Q3: "Apply now, 8s
// Annuler toast (Recommended)"). Every time reads now as Friday 11 December 2026 at 12:00 in Toronto,
// so the page draws the same on any day. No static twin: editing in place needs script; a static page
// shows a record's facts read-only in ud-description-list (tests/component-css.test.mjs MIRROR).
const NOW = '2026-12-11T17:00:00Z';
const ZONE = 'America/Toronto';
const HOUR = 3_600_000;
const ago = (ms: number) => new Date(Date.parse(NOW) - ms).toISOString();

const STATUSES = [
  { value: 'proof', label: 'Proof sent' },
  { value: 'production', label: 'In production' },
  { value: 'ready', label: 'Ready' },
];
const PEOPLE = [
  { value: 'jules', label: 'Jules Grappe' },
  { value: 'maya', label: 'Maya Roy' },
  { value: 'kaleb', label: 'Kaleb Knister' },
];

/** A ghost Picker that applies on pick, with Undo. */
function Pick({ label, options, initial, placeholder }: { label: string; options: typeof STATUSES; initial: string | null; placeholder?: string }) {
  const [value, setValue] = useState<string | null>(initial);
  return (
    <Picker
      trigger="ghost"
      label={label}
      items={options}
      value={value}
      words={placeholder ? { placeholder } : undefined}
      onValueChange={(next: string | null) => {
        const before = value;
        setValue(next);
        toast.undo(`${label}: ${options.find((option) => option.value === next)?.label ?? 'none'}`, () => setValue(before));
      }}
    />
  );
}

function Text({ initial, placeholder }: { initial: string; placeholder?: string }) {
  const [value, setValue] = useState(initial);
  return <EditableText value={value} placeholder={placeholder} onCommit={(next) => setValue(next)} />;
}

const BASIC = () => (
  <PropertyList style={{ maxWidth: '18.5rem' }}>
    <Property label="Status">
      <Pick label="Status" options={STATUSES} initial="production" />
    </Property>
    <Property label="Owner">
      <Pick label="Owner" options={PEOPLE} initial="maya" />
    </Property>
    <Property label="Next step">
      <Text initial="Send the proof to the client" />
    </Property>
    <PropertyFoot created={ago(72 * HOUR)} createdBy="Jules" updated={ago(26 * HOUR)} now={NOW} zone={ZONE} />
  </PropertyList>
);

// A long record: past twelve properties the search comes.
const MANY: [string, string][] = [
  ['Status', 'In production'],
  ['Owner', 'Maya Roy'],
  ['Due', 'Fri, Dec 18'],
  ['Payment', 'Deposit received'],
  ['Method', 'Embroidery'],
  ['Quantity', '24 pieces'],
  ['Client', 'Club de ski Orford'],
  ['Contact', 'Sofia'],
  ['Garment', 'Cuffed toque, black'],
  ['Colour', 'Black'],
  ['Placement', 'Front, centred'],
  ['Thread', 'Madeira 1800'],
  ['Artwork', 'orford-logo-v3.pdf'],
  ['Ship to', '1 rue Exemple, Sherbrooke'],
];

export default examplePage({
  name: 'property-list',
  title: 'PropertyList',
  group: 'Content',
  useWhen:
    'A record\'s properties, in its sidebar or a peek: each label over the value a person changes in place (a ghost Picker, an EditableText) or reads (readOnly, with its reason). The facts of a page nobody edits are a DescriptionList.',
  source: 'registry/new-york/ui/property-list.tsx',
  rules: [
    'D-97 (proposed): a <dl>, each label 12/16 muted over its value, the value a full-width ghost trigger, 32 on a mouse and 44 on touch',
    'An empty value names its action, never a dash',
    'readOnly: plain text and a lock whose Tooltip says the reason; a press shows it under the value (touch has no hover)',
    'Past 12 properties a search filters them by label',
    'D-70 and D-71: no row lines, no card',
  ],
  examples: [
    { name: 'Pickers and a text', render: BASIC },
    {
      name: 'Empty values name their action',
      render: () => (
        <PropertyList style={{ maxWidth: '18.5rem' }}>
          <Property label="Owner">
            <Pick label="Owner" options={PEOPLE} initial={null} placeholder="Assign someone" />
          </Property>
          <Property label="Next step">
            <Text initial="" placeholder="Add a step" />
          </Property>
          <Property label="Invoice" readOnly="An invoice is made in Invoice Ninja once the quote is accepted." empty="No invoice yet" />
        </PropertyList>
      ),
    },
    {
      name: 'Read-only, with its reason',
      render: () => (
        <div style={{ display: 'grid', gap: 'var(--space-2)', maxWidth: '18.5rem' }}>
          <PropertyList>
            <Property label="Invoice" readOnly="Issued: it changes in Invoice Ninja, not here.">
              F-1042
            </Property>
            <Property label="Total" readOnly="The total follows the lines and the taxes.">
              1 284,50 $
            </Property>
          </PropertyList>
          <Note>Hover or focus the lock for the reason; a press shows it under the value.</Note>
        </div>
      ),
    },
    {
      name: 'A group that folds',
      render: () => (
        <PropertyList style={{ maxWidth: '18.5rem' }}>
          <Property label="Status">
            <Pick label="Status" options={STATUSES} initial="proof" />
          </Property>
          <PropertyGroup heading="Shipping">
            <Property label="Ship to">
              <Text initial="1 rue Exemple, Sherbrooke" />
            </Property>
            <Property label="Carrier" readOnly="The carrier is chosen when the label is printed." empty="Not chosen yet" />
          </PropertyGroup>
        </PropertyList>
      ),
    },
    {
      name: 'Past 12, a search',
      render: () => (
        <PropertyList style={{ maxWidth: '18.5rem' }}>
          {MANY.map(([label, value]) => (
            <Property key={label} label={label}>
              {value}
            </Property>
          ))}
        </PropertyList>
      ),
    },
    {
      name: 'In French, the foot',
      render: () => (
        <div lang="fr" style={{ maxWidth: '18.5rem' }}>
          <PropertyList>
            <Property label="Prochaine étape">
              <Text initial="" placeholder="Ajouter une étape" />
            </Property>
            <Property label="Facture" readOnly="Émise : elle change dans Invoice Ninja.">
              F-1042
            </Property>
            <PropertyFoot created={ago(72 * HOUR)} createdBy="Jules" updated={ago(26 * HOUR)} updatedBy="Maya" now={NOW} zone={ZONE} />
          </PropertyList>
        </div>
      ),
    },
  ],
  measure: '[data-slot="property"]',
}) satisfies ComponentSpec;
