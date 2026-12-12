import { Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { examplePage, FramedExample } from '../example-kit';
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
                <IconButton variant="ghost" icon={<Info className="size-4" aria-hidden="true" />} label="About this order" />
              </TooltipTrigger>
              <TooltipContent>About this order</TooltipContent>
            </Tooltip>
          </div>
        </TooltipProvider>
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
  ],
  notInMatrix: {
    'Open in a cell':
      'TooltipContent portals to <body> unless its container prop names another element (W0-07). Drawn in <body>, it takes the page root\'s theme, not its quadrant\'s, so the workbench still shows each open state as a frame of its own.',
    'Static twin': 'None ships: a tooltip needs script for its positioning.',
  },
}) satisfies ComponentSpec;
