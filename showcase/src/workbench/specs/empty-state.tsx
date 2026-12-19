import type { ReactNode } from 'react';
import { Inbox, SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { examplePage } from '../example-kit';
import type { ComponentSpec } from '../types';

const noop = () => undefined;

// The static twin's icon: lucide's own markup, as a page writes it inline (ISC licence).
const StaticIcon = ({ children }: { children: ReactNode }) => <div className="ud-empty-state-icon">{children}</div>;

export default examplePage({
  name: 'empty-state',
  title: 'EmptyState',
  group: 'Content',
  useWhen:
    'What a list or a search shows when it has nothing, by its cause: no-results (a filter or a search left nothing; clear them), nothing-yet (never held anything; create the first), error (could not load; try again). A title, a line of help and at most one way forward. In operations it has no box: the words sit on the surface.',
  source: 'registry/new-york/ui/empty-state.tsx',
  rules: [
    'D-95 (proposed): cause no-results, nothing-yet or error, each with its icon, its words and its one action',
    'D-95: no dashed outline and no sunken fill in operations; the title in the body\'s strong style there (Kaleb: "No border ever, tone in content (Recommended)")',
    'Ban 18: a fallback that renders nothing communicates nothing',
    'P-22 (v5.2.0, proposed): no-results says what it clears, the filters by default or the search (clears="search") when only a search is set',
    'Rule 5: Clear filters and Retry are secondary; only nothing-yet\'s create action may be the screen\'s one accent',
  ],
  examples: [
    {
      // v5.2.0 (P-22): a search that left nothing, with no filter set, offers to clear the search.
      name: 'No results',
      render: () => <EmptyState cause="no-results" lang="en" description='No job matches "caps" in this view.' clears="search" onClear={noop} />,
      static: () => (
        <div className="ud-empty-state" data-cause="no-results">
          <StaticIcon>
            <SearchX aria-hidden="true" />
          </StaticIcon>
          <h3 className="ud-empty-state-title">No results</h3>
          <p className="ud-empty-state-description">No job matches "caps" in this view.</p>
          <div className="ud-empty-state-action">
            <a className="ud-btn ud-btn-secondary" href="?">
              Clear search
            </a>
          </div>
        </div>
      ),
    },
    {
      name: 'Filters left nothing',
      render: () => <EmptyState cause="no-results" lang="en" description="No job in this view matches these filters." onClear={noop} />,
      static: () => (
        <div className="ud-empty-state" data-cause="no-results">
          <StaticIcon>
            <SearchX aria-hidden="true" />
          </StaticIcon>
          <h3 className="ud-empty-state-title">No results</h3>
          <p className="ud-empty-state-description">No job in this view matches these filters.</p>
          <div className="ud-empty-state-action">
            <a className="ud-btn ud-btn-secondary" href="?">
              Clear filters
            </a>
          </div>
        </div>
      ),
    },
    {
      name: 'Nothing yet',
      render: () => <EmptyState cause="nothing-yet" lang="en" title="No orders yet" description="Orders show up here once a client approves a quote." action={<Button>New order</Button>} />,
      static: () => (
        <div className="ud-empty-state" data-cause="nothing-yet">
          <StaticIcon>
            <Inbox aria-hidden="true" />
          </StaticIcon>
          <h3 className="ud-empty-state-title">No orders yet</h3>
          <p className="ud-empty-state-description">Orders show up here once a client approves a quote.</p>
          <div className="ud-empty-state-action">
            <a className="ud-btn ud-btn-primary" href="#new">
              New order
            </a>
          </div>
        </div>
      ),
    },
    {
      name: 'Error',
      render: () => <EmptyState cause="error" lang="en" description="The server did not answer. Your filters are kept." onRetry={noop} />,
      static: 'An error state needs the script that loads the list; a static page has no load to retry.',
    },
    {
      name: 'French words',
      render: () => <EmptyState cause="no-results" lang="fr" description="Aucune commande ne correspond à « casquette »." clears="search" onClear={noop} />,
      static: () => (
        <div className="ud-empty-state" data-cause="no-results" lang="fr">
          <h3 className="ud-empty-state-title">Aucun résultat</h3>
          <p className="ud-empty-state-description">Aucune commande ne correspond à « casquette ».</p>
          <div className="ud-empty-state-action">
            <a className="ud-btn ud-btn-secondary" href="?">
              Effacer la recherche
            </a>
          </div>
        </div>
      ),
    },
    {
      name: 'Title only',
      render: () => <EmptyState title="No orders yet" />,
      static: () => (
        <div className="ud-empty-state">
          <h3 className="ud-h3">No orders yet</h3>
        </div>
      ),
    },
  ],
  notInMatrix: {
    'Several actions': 'At most one: action wins over onClear and onRetry, and only the first of several shows (tests/components/wave3-slice5.test.tsx).',
    'In a table': 'DataTable passes its empty cause through (?component=data-table); the job queue says "Clear search" for a search alone (?page=ops-queue&q=zzz) and "Clear filters" once a filter is set.',
  },
  staticLabel: 'Static ud-empty-state',
  staticClasses: () => 'ud-empty-state',
}) satisfies ComponentSpec;
