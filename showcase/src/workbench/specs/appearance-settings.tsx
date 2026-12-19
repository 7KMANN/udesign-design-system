import { useId, useState } from 'react';
import { AppearanceProvider } from '@/components/ui/appearance-provider';
import { AppearanceSettings } from '@/components/ui/appearance-settings';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import type { AppearanceTheme } from '@/components/ui/use-appearance';
import { markup as staticAppearance, type AppearanceOptions } from '../../../../js/static/appearance';
import { examplePage, FramedExample, Markup } from '../example-kit';
import type { ComponentSpec } from '../types';

// AppearanceSettings (v5.2.0, Q-07): the Appearance section, one part where five tools drew it five
// ways. It reads the app's AppearanceProvider, which writes <html>, so each React example is a frame of
// its own: a choice changes that frame's page, never the workbench around it. The frame keeps nothing
// (storageKey null) and starts on the theme its cell shows. The static rows are the markup
// udStatic.markup.appearance writes, unmounted here: they show the section's defaults (Système, and
// Automatique or the product's density); dist/ud-static.js shows the kept choice on a page.

const COMPACT = 'le tableau de production';

/** The static section, its ids its own: every quadrant draws one, and ids are unique in a page. */
function Static(options: Omit<AppearanceOptions, 'id'>) {
  const id = `wb-appearance-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return <Markup html={staticAppearance({ ...options, id })} />;
}

/** The frame's own app: one provider around the section, as the root layout holds it. */
function InFrame({ children }: { children: React.ReactNode }) {
  const [initial] = useState<AppearanceTheme>(() => (new URLSearchParams(window.location.search).get('theme') === 'dark' ? 'dark' : 'light'));
  return (
    <AppearanceProvider storageKey={null} initial={{ theme: initial }}>
      <div className="p-[var(--surface-padding,1rem)]">{children}</div>
    </AppearanceProvider>
  );
}

export default examplePage({
  name: 'appearance-settings',
  title: 'AppearanceSettings',
  group: 'Shells',
  useWhen:
    "The Appearance setting's section in a product's settings page: Thème, then Densité, both segmented, in one order and one set of words, and the single keys' switch. Each choice applies at once. It reads the app's AppearanceProvider. A presentation product, or a tool with no rows, passes density={false}; a tool with no sidebar opens it from a toolbar button in a Dialog, with heading={false}. Static pages write ud-appearance with udStatic.markup.appearance or Python appearance().",
  source: 'registry/new-york/ui/appearance-settings.tsx',
  rules: [
    'D-70: Appearance is one setting of the person\'s, chosen once in the settings page and applied to the whole app',
    'v5.2.0 (Q-07): one order and one set of words, both choices segmented, in React and static alike',
    'D-93 (proposed): a few short modes are segmented; a setting of two to five short words is too (Q-02)',
    'D-11 amended, Δ-106: Automatique only for a product with a screen that opens compact',
    'D-88 (proposed): the single keys\' switch, in operations',
    'D-119 (proposed): with no sidebar, a toolbar button opens it in a Dialog',
    'Rule 5: a choice that applies at once has no save button and spends no accent',
  ],
  examples: [
    {
      name: 'Operations, with Automatique',
      render: () => (
        <FramedExample component="appearance-settings" example="Operations, with Automatique" title="AppearanceSettings in operations, with a screen that opens compact" pin="operations" height="34rem">
          <InFrame>
            <AppearanceSettings lang="fr" compactScreens={COMPACT} />
          </InFrame>
        </FramedExample>
      ),
      static: () => <Static compactScreens={COMPACT} />,
    },
    {
      name: 'No density',
      render: () => (
        <FramedExample component="appearance-settings" example="No density" title="AppearanceSettings with density={false}" pin="presentation" height="18rem">
          <InFrame>
            <AppearanceSettings lang="fr" density={false} />
          </InFrame>
        </FramedExample>
      ),
      static: () => <Static density={false} />,
    },
    {
      name: 'In a dialog',
      render: () => (
        <FramedExample component="appearance-settings" example="In a dialog" title="AppearanceSettings in a Dialog opened from the toolbar" pin="operations" height="36rem">
          <InFrame>
            <Dialog defaultOpen>
              <DialogContent>
                <DialogTitle>Apparence</DialogTitle>
                <DialogDescription>S’applique à tout l’outil, sur cet appareil.</DialogDescription>
                <AppearanceSettings lang="fr" heading={false} />
              </DialogContent>
            </Dialog>
          </InFrame>
        </FramedExample>
      ),
      static: () => <Static heading={false} />,
    },
  ],
  staticLabel: 'Static ud-appearance',
  staticClasses: () => 'ud-appearance',
}) satisfies ComponentSpec;
