import { useId, useState } from 'react';
import { AppearanceProvider, useAppearanceContext } from '@/components/ui/appearance-provider';
import type { AppearanceDensity, AppearanceTheme } from '@/components/ui/use-appearance';
import { ChoiceGroup } from '@/components/ui/choice-group';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { examplePage, FramedExample, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// AppearanceProvider (v5.1.0, Δ-274 proposed): the Appearance setting held once for the whole app,
// and useAppearanceContext() read by its settings section and by its pages. It writes <html>, so the
// example is a frame of its own: the setting changes that frame's page, never the workbench around it.
// The frame keeps nothing between visits (storageKey null) and starts on the theme the cell shows, so
// it reads the same as its neighbours until someone picks another.

const THEMES = [
  { value: 'light', label: 'Clair' },
  { value: 'dark', label: 'Sombre' },
  { value: 'system', label: 'Système' },
];
const DENSITIES = [
  { value: 'default', label: 'Standard', detail: '44 px' },
  { value: 'compact', label: 'Compacte', detail: '36 px' },
];
const JOBS: [string, string, string][] = [
  ['J-2418', 'Casquettes brodées', '48'],
  ['J-2419', 'Hoodies DTF', '120'],
  ['J-2420', 'Polos brodés', '36'],
];

/** The settings section: one reader of the shared state, which changes it. */
function Settings() {
  const { theme, setTheme, density, resolvedDensity, setDensity } = useAppearanceContext();
  const id = useId();
  return (
    <section aria-labelledby={`${id}-title`} className="grid gap-4">
      <h2 id={`${id}-title`} className="ud-h3">
        Apparence (la section des paramètres)
      </h2>
      <div className="grid gap-2">
        <span id={`${id}-theme`} className="font-medium">
          Thème
        </span>
        <ChoiceGroup aria-labelledby={`${id}-theme`} choices={THEMES} value={theme} onValueChange={(value) => setTheme(value as AppearanceTheme)} />
      </div>
      <div className="grid gap-2">
        <span id={`${id}-density`} className="font-medium">
          Densité
        </span>
        <ChoiceGroup
          variant="rows"
          aria-labelledby={`${id}-density`}
          choices={DENSITIES}
          value={density === 'auto' ? resolvedDensity : density}
          onValueChange={(value) => setDensity(value as AppearanceDensity)}
        />
      </div>
    </section>
  );
}

/** A page of the app: another reader of the same state, which only shows it. */
function Page() {
  const { resolvedTheme, resolvedDensity } = useAppearanceContext();
  return (
    <section aria-label="Une page de l’outil" className="grid gap-2">
      <h2 className="ud-h3">Une page de l’outil</h2>
      <p data-testid="appearance-page-reads" className="m-0 text-[var(--muted-foreground)]">
        {`Lu par la page : ${resolvedTheme === 'dark' ? 'sombre' : 'clair'}, rangées ${resolvedDensity === 'compact' ? '36' : '44'} px.`}
      </p>
      <Table aria-label="Travaux">
        <TableHeader>
          <TableRow>
            <TableHead>Travail</TableHead>
            <TableHead>Articles</TableHead>
            <TableHead className="text-right">Quantité</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {JOBS.map(([code, name, quantity]) => (
            <TableRow key={code}>
              <TableCell>{code}</TableCell>
              <TableCell>{name}</TableCell>
              <TableCell numeric>{quantity}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  );
}

/** The frame's own app: one provider, the settings section and a page under it. */
function OneSetting() {
  // The frame's address carries the cell's theme (example-kit's frameSrc): start there.
  const [initial] = useState<AppearanceTheme>(() => (new URLSearchParams(window.location.search).get('theme') === 'dark' ? 'dark' : 'light'));
  return (
    <AppearanceProvider storageKey={null} initial={{ theme: initial }}>
      <div className="grid gap-6 p-[var(--surface-padding,1rem)] md:grid-cols-2">
        <Settings />
        <Page />
      </div>
    </AppearanceProvider>
  );
}

const LAYOUT = `// app/layout.tsx, a server component
import { AppearanceScript } from "@/components/ui/appearance-script"
import { AppearanceProvider } from "@/components/ui/appearance-provider"

<html lang="fr-CA" data-design="operations" suppressHydrationWarning>
  <head><AppearanceScript /></head>
  <body><AppearanceProvider onChange={saveForUser}>{children}</AppearanceProvider></body>
</html>`;

export default examplePage({
  name: 'appearance-provider',
  title: 'AppearanceProvider',
  group: 'Shells',
  useWhen:
    'The Appearance setting held once for the whole app: put AppearanceProvider around the app in its root layout, and read useAppearanceContext() in the settings section and in any page. A server layout writes <AppearanceScript /> from appearance-script in <head>, so the attributes are on <html> before the first paint.',
  source: 'registry/new-york/ui/appearance-provider.tsx',
  rules: [
    'D-70: Appearance is one setting of the person\'s, chosen once in the settings page and applied to the whole app',
    'Δ-274 (proposed): one AppearanceProvider per app; the settings section and the pages read useAppearanceContext()',
    'Δ-274 (proposed): appearance-script has no "use client", so a server layout writes <AppearanceScript /> (nonce for a Content-Security-Policy)',
    'D-11 amended, Δ-106: until the person chooses, the product\'s own density applies (defaultDensity)',
  ],
  examples: [
    {
      name: 'One setting, two readers',
      render: () => (
        <FramedExample component="appearance-provider" example="One setting, two readers" title="AppearanceProvider: the settings section and a page read one state" pin="operations" height="26rem">
          <OneSetting />
        </FramedExample>
      ),
    },
    {
      name: 'The server layout',
      render: () => (
        <div className="grid gap-2">
          <Note>The root layout stays a server component: the script from appearance-script, the provider around the app.</Note>
          <pre className="m-0 whitespace-pre-wrap rounded-[var(--radius)] bg-[var(--muted)] p-[var(--space-3)] text-[length:var(--text-sm,0.875rem)] [overflow-wrap:anywhere]">
            <code>{LAYOUT}</code>
          </pre>
        </div>
      ),
    },
  ],
}) satisfies ComponentSpec;
