import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Moment } from '@/components/ui/moment';
import { examplePage, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// Copied from the System matrix (pages/KitchenSink.tsx, MomentDemo). The badge's words are the
// signal; the wrapper only adds emphasis, so under reduced motion the change still reads.
function MomentDemo({ intensity }: { intensity: 1 | 2 }) {
  const [active, setActive] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Repeated per example: outline, never the accent (rule 5). */}
      <Button
        variant="outline"
        onClick={() => {
          setActive(false);
          // Re-trigger on the next frame so a repeated click restarts the transition.
          requestAnimationFrame(() => setActive(true));
        }}
      >
        Fire intensity {intensity}
      </Button>
      <Moment intensity={intensity} active={active}>
        <Badge tone={intensity === 2 ? 'success' : 'progress'} variant={intensity === 2 ? 'solid' : 'subtle'}>
          {intensity === 2 ? 'Loop closed' : 'Stage advanced'}
        </Badge>
      </Moment>
    </div>
  );
}

export default examplePage({
  name: 'moment',
  title: 'Moment',
  group: 'Status',
  useWhen:
    "A bounded, in-place reaction around the caller's own content once a write succeeds: intensity 1 for routine feedback, 2 for a closed loop. Use it only where the document declares data-game=\"on\"; the showcase always does. Not in core.",
  source: 'registry/new-york/ui/moment.tsx',
  rules: [
    'DESIGN.md "Motion": "Intensity 3 does not exist and is not reachable through any combination of published tokens"',
    'DESIGN.md "Motion primitives": "No portal, no fixed positioning, no overlay, no sound, no haptics."',
    'Ban 22: no screen-level celebration',
    'Ban 23: motion is never the only sign that a state changed',
    'Ban 24: the same intensity in both profiles',
  ],
  examples: [
    { name: 'Intensity 1', render: () => <MomentDemo intensity={1} /> },
    { name: 'Intensity 2', render: () => <MomentDemo intensity={2} /> },
    {
      name: 'Under reduced motion',
      render: () => (
        <Note>
          With prefers-reduced-motion set, --moment-intensity-1-scale and -2-scale compile to 1: the badge does not grow,
          and its words still say what happened. Set it in the system or the browser and reload to see it.
        </Note>
      ),
    },
  ],
  measure: '[data-slot="moment"]',
}) satisfies ComponentSpec;
