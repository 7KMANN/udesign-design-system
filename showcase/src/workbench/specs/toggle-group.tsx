import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Markup } from '../example-kit';
import type { ComponentSpec, MatrixCell } from '../types';

// Rows: one toggle on or off. Each cell is a group of one toggle, so the forced state lands on it
// alone; the Disabled column disables the toggle. The static row is a label around a native checkbox,
// the same classes, with no script (plan 3.10).
const PRESSED = ['on', 'off'] as const;

// lucide's check, as ToggleGroupItem draws it; a static page writes the same path.
const CHECK = '<svg class="ud-toggle-check" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 6 9 17l-5-5"/></svg>';

const staticToggle = (cell: MatrixCell) =>
  `<div class="ud-toggle-group" role="group" aria-label="Visible properties"><label class="ud-toggle"><input class="ud-toggle-input" type="checkbox"${cell.values.pressed === 'on' ? ' checked' : ''}${cell.state === 'disabled' ? ' disabled' : ''}>${CHECK}${cell.label}</label></div>`;

export default {
  name: 'toggle-group',
  title: 'ToggleGroup',
  group: 'Fields',
  useWhen:
    'Several choices, each on or off on its own: the properties a list shows, the days a job runs. One choice of a few is a ChoiceGroup (segmented in a toolbar); a long list of options is a Picker with multiple.',
  source: 'registry/new-york/ui/toggle-group.tsx',
  rules: [
    'D-93 (proposed): ToggleGroup on Base UI, the static ud-toggle-group on native checkboxes',
    'Rule 2: a pressed state',
    'Ban 11: never colour alone: a check shows while on',
    'Ban 16: no control without a pressed state',
    'Ban 20: 44px targets on touch',
    'Kaleb: "32 everywhere on a mouse (Recommended)"',
  ],
  axes: [{ name: 'pressed', label: 'Pressed', values: PRESSED }],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notInMatrix: {
    Keys: 'One Tab stop for the group; the arrow keys move between toggles, Home and End jump, Space and Enter press (Base UI). The display options (?component=display-options) show a whole group.',
    'Static keys': 'A static toggle is a native checkbox inside its label: Tab reaches each one and Space ticks it, with no script.',
  },
  label: 'Client',
  render: (cell) => (
    <ToggleGroup aria-label="Visible properties" value={cell.values.pressed === 'on' ? ['client'] : []} disabled={cell.state === 'disabled'}>
      <ToggleGroupItem value="client">{cell.label}</ToggleGroupItem>
    </ToggleGroup>
  ),
  staticTwin: {
    label: 'Static ud-toggle-group',
    classes: () => 'ud-toggle-group',
    render: (cell) => <Markup html={staticToggle(cell)} />,
  },
  measure: '.ud-toggle',
} satisfies ComponentSpec;
