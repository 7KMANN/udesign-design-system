import { CopyButton } from '@/components/ui/copy-button';
import { examplePage } from '../example-kit';
import type { ComponentSpec } from '../types';

// Wave 2, W2-29 (D-83 proposed): CopyButton and its static twin ud-copy, both on copy-core.ts. Both
// rows are pinned to French, the words a client reads. The copied and failed words show after a
// press: the "Copied" row draws the static state, and tests/components/static-parts.test.tsx and
// tests/static-build.test.mjs press both twins.
const LINK = 'https://udesign.ca/b/ab12';

export default examplePage({
  name: 'copy-button',
  title: 'CopyButton',
  group: 'Actions',
  useWhen:
    'A button that copies a text a person needs elsewhere: a link to share, an order number, a code. It says "Copié" with a check until it loses the focus; when the browser refuses, "Copie impossible" and the text is selected for a copy by hand. outline by default, secondary or ghost; never the accent.',
  source: 'registry/new-york/ui/copy-button.tsx',
  rules: [
    'D-83 (proposed): one copy core (copy-core.ts) for CopyButton and the static ud-copy',
    'Rule 5: never the accent; a copy is not the screen\'s one action',
    'Ban 11: copied is said in words and a polite region, never by the check alone',
    'D-39: an icon-only copy keeps its name in aria-label',
    'Rule 2, ban 16: it is a Button, with its hover, press and focus ring',
  ],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  examples: [
    {
      name: 'Outline, text and icon',
      render: (cell) => <CopyButton value={LINK} lang="fr" disabled={cell.state === 'disabled'} />,
      static: (cell) => (
        <button className="ud-btn ud-btn-outline ud-copy" type="button" data-ud-copy={LINK} disabled={cell.state === 'disabled'}>
          <span className="ud-copy-label">Copier</span>
        </button>
      ),
    },
    {
      name: 'Secondary, its own label',
      render: (cell) => <CopyButton value={LINK} lang="fr" label="Copier le lien" variant="secondary" disabled={cell.state === 'disabled'} />,
      static: (cell) => (
        <button className="ud-btn ud-btn-secondary ud-copy" type="button" data-ud-copy={LINK} disabled={cell.state === 'disabled'}>
          <span className="ud-copy-label">Copier le lien</span>
        </button>
      ),
    },
    {
      name: 'Copied',
      render: (cell) => <CopyButton value={LINK} lang="fr" variant="ghost" disabled={cell.state === 'disabled'} />,
      static: (cell) => (
        <button className="ud-btn ud-btn-ghost ud-copy" type="button" data-ud-copy={LINK} data-state="copied" disabled={cell.state === 'disabled'}>
          <span className="ud-copy-label">Copié</span>
        </button>
      ),
    },
    {
      name: 'Ghost, icon only',
      render: (cell) => <CopyButton value={LINK} lang="fr" variant="ghost" size="icon" disabled={cell.state === 'disabled'} />,
      static: 'The static ud-copy always shows its words: the state it says ("Copié", "Copie impossible") needs them.',
    },
  ],
  staticLabel: 'Static ud-copy',
  // Short labels: the row header does not wrap. The copied row is ud-copy with data-state="copied".
  staticClasses: (example) => (example === 'Secondary, its own label' ? 'ud-btn-secondary ud-copy' : example === 'Copied' ? 'ud-btn-ghost ud-copy' : 'ud-btn-outline ud-copy'),
  notInMatrix: {
    Pending: 'A copy is at once: it has no pending state.',
    Failed: '"Copie impossible" shows only when the browser refuses; tests/static-build.test.mjs and tests/components/static-parts.test.tsx refuse it on purpose.',
    'React copied row': 'The React row shows its rest words: its copied state follows a real press, which a matrix cell does not make.',
  },
  measure: 'button',
}) satisfies ComponentSpec;
