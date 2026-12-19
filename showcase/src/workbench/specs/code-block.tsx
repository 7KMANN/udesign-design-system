import { useId, type CSSProperties } from 'react';
import { Code, CodeBlock } from '@/components/ui/code-block';
import { markup as staticCodeBlock, type CodeBlockOptions } from '../../../../js/static/code-block';
import { examplePage, Markup, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// v5.1.0 slice F (Δ-283 proposed): CodeBlock and Code, and their static twins ud-code-block and ud-code,
// one look in css/components.css. The static row is the markup udStatic.markup.codeBlock writes,
// unmounted here: its copy is ud-copy's (tests/static-build.test.mjs and tests/e2e/static-twins.spec.ts
// press both twins). Both rows are pinned to French, the words a client reads.
const SCRIPT = 'npm ci\nnpm run build\n\n# Les fichiers prêts sont dans dist/\nls dist';
const LONG = 'curl -X POST "https://udesign.ca/api/hooks/commandes?source=boutique&retour=1" -H "Content-Type: application/json" -d \'{"commande": "UD-2041"}\'';
const NARROW: CSSProperties = { inlineSize: '22rem', maxInlineSize: '100%' };
// v5.2.0 (Q-15): a response a status page shows in its peek, longer than the box it gets.
const RESPONSE = [
  'HTTP/1.1 503 Service Unavailable',
  'content-type: application/json',
  'retry-after: 120',
  'cache-control: no-store',
  '',
  '{',
  '  "statut": "maintenance",',
  '  "message": "Le site revient dans quelques minutes.",',
  '  "reprise": "2026-12-19T14:30:00-05:00",',
  '  "services": ["boutique", "suivi", "paiement"]',
  '}',
].join('\n');

/** The static block, with an id of its own in each cell, so its copy names its own <code>. Its region
 *  says it is the static one: each landmark of a quadrant has a name of its own (axe landmark-unique). */
const StaticBlock = ({ style, label, ...options }: Omit<CodeBlockOptions, 'id'> & { style?: CSSProperties }) => {
  const id = `code-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return <Markup style={style} html={staticCodeBlock({ ...options, label: label && `${label} (HTML statique)`, id, lang: 'fr' })} />;
};

export default examplePage({
  name: 'code-block',
  title: 'CodeBlock',
  group: 'Content',
  useWhen:
    'Code a person reads or copies: an install script, a webhook body, a link with its token. The code shows exactly as written in the data face on --muted, a long line scrolls in the block\'s own box, which a keyboard reaches by Tab, and a ghost copy in the top end corner copies it exactly. Code is the inline form, in a sentence.',
  source: 'registry/new-york/ui/code-block.tsx',
  rules: [
    'Δ-283 (proposed): CodeBlock and Code wear the static classes ud-code-block and ud-code: one look for both twins',
    'Typography: JetBrains Mono (--font-data) is for codes; a block at --text-sm, inline code a step smaller than its sentence',
    'Every space and tab is kept; the copy is the code exactly',
    'The scroll box is in the Tab order (axe: scrollable-region-focusable), its focus ring inside its edge; the page never scrolls sideways',
    'Rule 5: the copy is ghost, never the accent; it sits beside the code, never over it',
    'v5.2.0 (Q-15): maxHeight caps the block (--code-block-max-block-size, none by default); past it the box scrolls both ways',
  ],
  examples: [
    {
      name: 'A script, with its copy',
      render: () => <CodeBlock code={SCRIPT} label="Construire le site" lang="fr" style={NARROW} />,
      static: () => <StaticBlock code={SCRIPT} label="Construire le site" style={NARROW} />,
    },
    {
      name: 'A long line scrolls',
      render: () => (
        <>
          <CodeBlock code={LONG} label="Appel du webhook" lang="fr" style={NARROW} />
          <Note>The line scrolls inside the block; Tab reaches the box, and the arrow keys scroll it.</Note>
        </>
      ),
      static: () => <StaticBlock code={LONG} label="Appel du webhook" style={NARROW} />,
    },
    {
      name: 'Wrapped',
      render: () => <CodeBlock code={LONG} label="Appel du webhook, lignes repliées" lang="fr" wrap style={NARROW} />,
      static: () => <StaticBlock code={LONG} label="Appel du webhook, lignes repliées" wrap style={NARROW} />,
    },
    {
      name: 'A height limit',
      render: () => (
        <>
          <CodeBlock code={RESPONSE} label="Réponse du serveur" lang="fr" maxHeight="10rem" style={NARROW} />
          <Note>maxHeight=&quot;10rem&quot; (--code-block-max-block-size): past it the box scrolls, both ways, by Tab and the arrow keys.</Note>
        </>
      ),
      static: () => <StaticBlock code={RESPONSE} label="Réponse du serveur" maxHeight="10rem" style={NARROW} />,
    },
    {
      name: 'No copy',
      render: () => <CodeBlock code="UD-2041-B7" label="Code de la commande" copy={false} lang="fr" style={NARROW} />,
      static: () => <StaticBlock code="UD-2041-B7" label="Code de la commande" copy={false} style={NARROW} />,
    },
    {
      name: 'Inline code',
      render: () => (
        <p className="ud-body" style={NARROW}>
          Lancez <Code>npm run build</Code> avant de publier le dossier <Code>dist/</Code>.
        </p>
      ),
      static: () => (
        <p className="ud-body" style={NARROW}>
          Lancez <code className="ud-code">npm run build</code> avant de publier le dossier <code className="ud-code">dist/</code>.
        </p>
      ),
    },
  ],
  staticLabel: 'Static ud-code-block',
  staticClasses: (example) => (example === 'Inline code' ? 'ud-code' : 'ud-code-block'),
  notInMatrix: {
    'Copied and failed': 'The copy is CopyButton and ud-copy: their page shows the copied word, and tests/static-build.test.mjs and tests/components/code-block.test.tsx press both.',
    Highlighting: 'No colours by syntax: a block reads in one ink, so nothing rests on colour alone.',
  },
  measure: '[data-slot="code-block"], .ud-code-block, .ud-code',
}) satisfies ComponentSpec;
