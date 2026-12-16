import { useState } from 'react';
import { TaskCheck, type TaskCheckHue } from '@/components/ui/task-check';
import { v4CompareBlock } from '../example-kit';
import type { ComponentSpec } from '../types';
import { TaskCheck as V4TaskCheck } from '../v4/task-check';

// The v4 compare block (W5-05, W5-06): a tick per hue on Radix and on Base UI, each live, in its
// scenario region (D-65).
function CompareTicks({ version }: { version: 'v4' | 'v5' }) {
  const [done, setDone] = useState<Record<string, boolean>>({ business: true });
  const Part = version === 'v4' ? V4TaskCheck : TaskCheck;
  return (
    <div data-scenario="task" className="grid gap-2">
      {(['day', 'business', 'ideas', 'dev'] as const).map((hue) => (
        <div key={hue} className="wbx-compare-item">
          <Part hue={hue} checked={done[hue] ?? false} onCheckedChange={(next: boolean) => setDone((all) => ({ ...all, [hue]: next }))} aria-label={`Task in ${hue}, ${version}`} />
          <span>{hue}</span>
        </div>
      ))}
    </div>
  );
}

// Rows: the real checked value. Blocks: the four list hues (a kind of work, never a status). Every
// cell is its own data-scenario="task" region: the --task-* tokens exist nowhere else (D-65).
const CHECKED = ['unchecked', 'checked'] as const;
const HUES = ['day', 'business', 'ideas', 'dev'] as const satisfies readonly TaskCheckHue[];

const keep = () => undefined;

export default {
  name: 'task-check',
  title: 'TaskCheck',
  group: 'Scenario',
  useWhen:
    'The tick of a task row in the task tool scenario (D-65), and only inside data-scenario="task". The box takes its list\'s hue; the row lays out around it, and the check is the row\'s Tab stop.',
  source: 'registry/new-york/ui/task-check.tsx',
  rules: [
    'Rule 2: a pressed state',
    'Rule 4: motion roles',
    'Ban 11: never colour alone',
    'Ban 16: no control without a pressed state',
    'Ban 20: 44px targets on touch',
    'Ban 23: motion is never the only signal',
    'D-65: the task tool scenario',
  ],
  axes: [
    { name: 'checked', label: 'Checked', values: CHECKED },
    { name: 'hue', label: 'Hue', values: HUES },
  ],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notInMatrix: {
    Pending: 'TaskCheck has no pending state: the scenario holds a change for --task-undo-window before it is sent (D-65).',
    'Static row': 'No static tick ships: Base UI behaviour, and a native checkbox is ban 9; scenario only, no static use (tests/component-css.test.mjs).',
  },
  label: 'Send the proof to the client',
  render: (cell) => (
    <div data-scenario="task">
      <TaskCheck
        hue={cell.values.hue as TaskCheckHue}
        checked={cell.values.checked === 'checked'}
        onCheckedChange={keep}
        aria-label={cell.label}
        disabled={cell.state === 'disabled'}
      />
    </div>
  ),
  measure: '[data-hue]',
  blocks: [v4CompareBlock('TaskCheck', () => <CompareTicks version="v4" />, () => <CompareTicks version="v5" />)],
} satisfies ComponentSpec;
