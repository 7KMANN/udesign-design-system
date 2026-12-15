import { Avatar } from '@/components/ui/avatar';
import { examplePage, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// Placeholder people: no real client or person.
const name = (who: string) => <span className="text-[length:var(--text-sm)]">{who}</span>;

export default examplePage({
  name: 'avatar',
  title: 'Avatar',
  group: 'Media and identity',
  useWhen:
    "A person's first initial in a circle on the brand tone. Use when a person's name stands beside it, as a sender is signed. It is decorative (aria-hidden): the name carries the meaning. Not in core: install it by name.",
  source: 'registry/new-york/ui/avatar.tsx',
  rules: [
    'D-64, DESIGN.md "Components": "the name is always written next to it and the avatar never stands alone"',
    'D-64: "With no letter to show (an empty or whitespace-only name) it renders nothing"',
    'D-64: two sizes, md (2rem) and lg (2.5rem)',
    'D-104 (proposed, W4-14): sm, 1.5rem with 11px initials, for a row\'s owner or lead',
    'Ban 11: no meaning by colour alone',
    'Ban 12: rounded-full only for genuine pills (badges, avatars, dots)',
  ],
  examples: [
    {
      name: 'Beside a name',
      render: () => (
        <div className="flex items-center gap-2">
          <Avatar name="Jules Exemple" />
          {name('Jules Exemple')}
        </div>
      ),
      static: () => (
        <div className="flex items-center gap-2">
          <span className="ud-avatar" aria-hidden="true">
            J
          </span>
          {name('Jules Exemple')}
        </div>
      ),
    },
    {
      name: 'Large',
      render: () => (
        <div className="flex items-center gap-3">
          <Avatar name="Kim Exemple" size="lg" />
          {name('Kim Exemple')}
        </div>
      ),
      static: () => (
        <div className="flex items-center gap-3">
          <span className="ud-avatar ud-avatar-lg" aria-hidden="true">
            K
          </span>
          {name('Kim Exemple')}
        </div>
      ),
    },
    {
      name: 'Small, in a row',
      render: () => (
        <div className="flex items-center gap-2">
          <Avatar name="Théo Exemple" size="sm" />
          {name('Théo Exemple')}
        </div>
      ),
      static: () => (
        <div className="flex items-center gap-2">
          <span className="ud-avatar ud-avatar-sm" aria-hidden="true">
            T
          </span>
          {name('Théo Exemple')}
        </div>
      ),
    },
    {
      name: 'A Quebec French initial',
      render: () => (
        <div className="flex items-center gap-2">
          <Avatar name="élodie Exemple" />
          {name('élodie Exemple')}
        </div>
      ),
      static: () => (
        <div className="flex items-center gap-2">
          <span className="ud-avatar" aria-hidden="true">
            É
          </span>
          {name('élodie Exemple')}
        </div>
      ),
    },
    {
      name: 'Senders in a list',
      render: () => (
        <ul className="grid gap-2">
          {['Alex Exemple', 'Béa Exemple', 'Chris Exemple'].map((who) => (
            <li key={who} className="flex items-center gap-2">
              <Avatar name={who} />
              {name(who)}
            </li>
          ))}
        </ul>
      ),
      static: () => (
        <ul className="grid gap-2">
          {['Alex Exemple', 'Béa Exemple', 'Chris Exemple'].map((who) => (
            <li key={who} className="flex items-center gap-2">
              <span className="ud-avatar" aria-hidden="true">
                {who.charAt(0)}
              </span>
              {name(who)}
            </li>
          ))}
        </ul>
      ),
    },
    {
      name: 'A blank name',
      render: () => (
        <div className="grid gap-1">
          <div className="flex items-center gap-2">
            <Avatar name="   " />
            {name('(no name on file)')}
          </div>
          <Note>Avatar returns null for a blank name: no empty circle.</Note>
        </div>
      ),
      static: 'The static markup omits the element when there is no letter (D-64).',
    },
  ],
  staticLabel: 'Static ud-avatar',
  staticClasses: (example) => (example === 'Large' ? 'ud-avatar ud-avatar-lg' : example === 'Small, in a row' ? 'ud-avatar ud-avatar-sm' : 'ud-avatar'),
  measure: '[aria-hidden="true"]',
}) satisfies ComponentSpec;
