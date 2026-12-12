import { Avatar } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { examplePage, Note } from '../example-kit';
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
    },
  ],
  notInMatrix: {
    'Static twin': 'None ships: a static page has nothing loading (tests/component-css.test.mjs).',
  },
}) satisfies ComponentSpec;
