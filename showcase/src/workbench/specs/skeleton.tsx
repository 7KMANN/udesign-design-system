import { Avatar } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { examplePage, Note, renderBlock } from '../example-kit';
import type { ComponentSpec } from '../types';

export default examplePage({
  name: 'skeleton',
  title: 'Skeleton',
  group: 'Status',
  useWhen:
    'A placeholder the size of the content it stands in for, while that content loads. Use it for a known shape that will arrive, sized to the real thing, so nothing jumps when it does.',
  source: 'registry/new-york/ui/skeleton.tsx',
  rules: [
    'DESIGN.md "Feedback primitives": "A fallback of a different height causes a jump on arrival, which reads worse than the pause it replaced."',
    'D-58: "Where only phrasing content may go, inside a button, a link or a line of text, it is drawn on a span"',
    'Ban 18: no fallback that renders nothing',
    'Rule 4: it pulses on --motion-duration-ambient, and holds still under reduced motion',
  ],
  examples: [
    {
      name: 'Lines of text',
      render: () => (
        <div className="grid max-w-sm gap-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ),
      // The twin: the same three lines, sized by the page, as a generator sizes them.
      static: () => (
        <div style={{ display: 'grid', gap: 'var(--space-2)', maxInlineSize: '24rem' }} aria-busy="true">
          <div className="ud-skeleton" aria-hidden="true" style={{ blockSize: '1rem', inlineSize: '75%' }} />
          <div className="ud-skeleton" aria-hidden="true" style={{ blockSize: '1rem' }} />
          <div className="ud-skeleton" aria-hidden="true" style={{ blockSize: '1rem', inlineSize: '50%' }} />
        </div>
      ),
    },
    {
      name: 'A row beside the row it stands for',
      render: () => (
        <div className="grid max-w-sm gap-3">
          <div className="flex items-center gap-2">
            <Skeleton className="size-8 rounded-full" />
            <div className="grid flex-1 gap-1">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-40" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Avatar name="Jules Exemple" />
            <div className="grid flex-1 gap-1">
              <span className="text-[length:var(--text-sm)] leading-4">Jules Exemple</span>
              <span className="text-[length:var(--text-xs)] leading-3 text-[var(--muted-foreground)]">Épreuve approuvée</span>
            </div>
          </div>
          <Note>The placeholder above and the row it stands for should be the same height.</Note>
        </div>
      ),
      static: () => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', maxInlineSize: '24rem' }} aria-busy="true">
          <div className="ud-skeleton" aria-hidden="true" style={{ blockSize: '2rem', inlineSize: '2rem', flexShrink: 0, borderRadius: 'var(--radius-pill)' }} />
          <div style={{ display: 'grid', flex: 1, gap: 'var(--space-1)' }}>
            <div className="ud-skeleton" aria-hidden="true" style={{ blockSize: '1rem', inlineSize: '7rem' }} />
            <div className="ud-skeleton" aria-hidden="true" style={{ blockSize: '0.75rem', inlineSize: '10rem' }} />
          </div>
        </div>
      ),
    },
    {
      name: 'On a span, in a line of text',
      render: () => (
        <p className="m-0 text-[length:var(--text-sm)]">
          Total:{' '}
          <Skeleton asChild>
            <span className="inline-block h-4 w-16 align-middle" />
          </Skeleton>{' '}
          pièces
        </p>
      ),
      static: () => (
        <p style={{ margin: 0, fontSize: 'var(--text-sm)' }}>
          Total: <span className="ud-skeleton" aria-hidden="true" style={{ blockSize: '1rem', inlineSize: '4rem' }} /> pièces
        </p>
      ),
    },
  ],
  // W1-25: ud-skeleton, the twin, for a static page whose script loads part of it (a stock count, a
  // price). The page sets the size, as a product sets Skeleton's.
  staticLabel: 'Static ud-skeleton',
  staticClasses: () => 'ud-skeleton',
  notInMatrix: {
    'Hover, pressed, focus, disabled': 'Skeleton is a placeholder, not a control: it has no interactive state.',
  },
  // W5-04 (D-109, Δ-220): a Skeleton inside a line of text, drawn as a <span> through render.
  blocks: [
    renderBlock('Skeleton', () => [
      { label: '<Skeleton>', node: <Skeleton className="h-4 w-16" /> },
      { label: 'render={<span />}', node: <p style={{ margin: 0, fontSize: 'var(--text-sm)' }}>Total: <Skeleton render={<span className="inline-block h-4 w-16 align-middle" />} /> pièces</p> },
    ]),
  ],
}) satisfies ComponentSpec;
