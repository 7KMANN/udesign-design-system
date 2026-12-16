import { Info, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { examplePage, FramedExample } from '../example-kit';
import { tooltipCompare } from '../overlay-compare';
import type { ComponentSpec } from '../types';

const keep = () => undefined;

export default examplePage({
  name: 'tooltip',
  title: 'Tooltip',
  group: 'Overlays',
  useWhen:
    'A short label beside a control, shown on hover and on keyboard focus. Use it for a hint the control can do without: hover is supplemental, so nothing a person needs lives only in a tooltip, and an icon-only control keeps its own name.',
  source: 'registry/new-york/ui/tooltip.tsx',
  rules: [
    'DESIGN.md "Interaction states": "Hover is supplemental. Every action must also work by keyboard and touch."',
    'Ban 13: an icon-only control has an accessible name of its own, not only a tooltip',
    'DESIGN.md "Elevation": overlays use --shadow-3',
    'Rule 4: it opens on the motion roles',
    'D-82 (proposed), DESIGN.md "Overlays": it waits --motion-delay-tooltip (400ms, read once) on hover, opens at once on keyboard focus, and never on touch',
    'D-82 (proposed): shortcut="mod+k" shows the keys as a KbdGroup after the label and names them in aria-keyshortcuts on the trigger',
  ],
  examples: [
    {
      name: 'Trigger',
      render: () => (
        // Copied from the System matrix: focus or hover the button.
        <TooltipProvider>
          <div className="flex flex-wrap items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="secondary">Focus for help</Button>
              </TooltipTrigger>
              <TooltipContent>Tooltip content uses semantic popover roles.</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <IconButton tooltip={false} variant="ghost" icon={<Info className="size-4" aria-hidden="true" />} label="About this order" />
              </TooltipTrigger>
              <TooltipContent>About this order</TooltipContent>
            </Tooltip>
            <Tooltip shortcut="mod+k">
              <TooltipTrigger asChild>
                <IconButton tooltip={false} variant="ghost" icon={<Search className="size-4" aria-hidden="true" />} label="Search the jobs" />
              </TooltipTrigger>
              <TooltipContent>Search the jobs</TooltipContent>
            </Tooltip>
          </div>
        </TooltipProvider>
      ),
    },
    {
      name: 'Open, with a shortcut',
      render: () => (
        <FramedExample component="tooltip" example="Open, with a shortcut" title="Tooltip, open with its shortcut" height="14rem">
          <div className="wbx-stage-center">
            <Tooltip open onOpenChange={keep} shortcut="mod+k">
              <TooltipTrigger asChild>
                <IconButton tooltip={false} variant="ghost" icon={<Search className="size-4" aria-hidden="true" />} label="Search the jobs" />
              </TooltipTrigger>
              <TooltipContent>Search the jobs</TooltipContent>
            </Tooltip>
          </div>
        </FramedExample>
      ),
    },
    {
      name: 'Open',
      render: () => (
        <FramedExample component="tooltip" example="Open" title="Tooltip, open" height="14rem">
          <div className="wbx-stage-center">
            <TooltipProvider>
              <Tooltip open onOpenChange={keep}>
                <TooltipTrigger asChild>
                  <Button variant="secondary">Focus for help</Button>
                </TooltipTrigger>
                <TooltipContent>Tooltip content uses semantic popover roles.</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </FramedExample>
      ),
    },
    {
      name: 'Open, long text',
      render: () => (
        <FramedExample component="tooltip" example="Open, long text" title="Tooltip, open with a long label" height="16rem">
          <div className="wbx-stage-center">
            <TooltipProvider>
              <Tooltip open onOpenChange={keep}>
                <TooltipTrigger asChild>
                  <Button variant="secondary">Voir le détail</Button>
                </TooltipTrigger>
                <TooltipContent>
                  A longer hint wraps at the tooltip's maximum width instead of running off the screen, so it stays readable on a phone.
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </FramedExample>
      ),
    },
    {
      // W4-31 (Δ-212 proposed): a chart draws its own tooltip from --data-tooltip (Analytics); a
      // control's name shows in this Tooltip, a popover surface. Side by side, so neither stands in for the other.
      name: 'Beside the chart\'s tooltip',
      render: () => (
        <FramedExample component="tooltip" example="Beside the chart's tooltip" title="The registry Tooltip beside a chart's own tooltip" height="14rem">
          <div className="wbx-stage-center" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 'var(--space-8)', alignItems: 'flex-start' }}>
            <figure className="chart-tooltip-figure" style={{ minInlineSize: '14rem', justifyItems: 'center' }}>
              <TooltipProvider>
                <Tooltip open onOpenChange={keep}>
                  <TooltipTrigger asChild>
                    <Button variant="secondary">Exporter</Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">Exporter le rapport</TooltipContent>
                </Tooltip>
              </TooltipProvider>
              {/* Under the open tooltip, which is drawn over the figure. */}
              <figcaption style={{ marginBlockStart: 'var(--space-8)' }}>The registry Tooltip, a control's name</figcaption>
            </figure>
            <figure className="chart-tooltip-figure">
              <div className="chart-tooltip" role="note" aria-label="Infobulle du graphique">
                <strong>Broderie</strong>
                <span>68 unités</span>
              </div>
              <figcaption>The chart's own tooltip, --data-tooltip</figcaption>
            </figure>
          </div>
        </FramedExample>
      ),
    },
  ],
  notInMatrix: {
    'Open in a cell':
      'TooltipContent portals to <body> unless its container prop names another element (W0-07). Drawn in <body>, it takes the page root\'s theme, not its quadrant\'s, so the workbench still shows each open state as a frame of its own.',
    'Static twin': 'None ships: a tooltip needs script for its positioning.',
    Touch: 'A tap never opens it (Base UI opens on a mouse\'s hover and on keyboard focus only); tests/e2e/overlays-slice3.spec.ts taps the trigger at 375 and finds no tooltip.',
    'Inside a Drawer': 'It works inside the Base UI Drawer: the first Escape closes the tooltip, the second the drawer (showcase/fixtures.html?fixture=overlay-nesting&host=drawer&widget=tooltip).',
  },
  blocks: [tooltipCompare],
}) satisfies ComponentSpec;
