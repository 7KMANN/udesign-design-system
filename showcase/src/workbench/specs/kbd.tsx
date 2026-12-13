import { Kbd, KbdGroup, type KbdLanguage, type KbdPlatform, kbdLabel } from '@/components/ui/kbd';
import type { ComponentSpec } from '../types';

// Rows: the shortcuts the queue and the menus show. Blocks: the platform and the language, each
// pinned by prop, so every block reads the same on any machine. A keycap is decoration, so its one
// state is rest.
const KEYS = { 'one key': 'J', 'mod + key': 'mod+z', 'shift + F10': 'shift+F10', escape: 'escape', enter: 'enter' } as const;
type Keys = keyof typeof KEYS;
const PLATFORMS = { 'Windows, French': ['other', 'fr'], 'Windows, English': ['other', 'en'], 'Mac, French': ['mac', 'fr'] } as const;
type Platform = keyof typeof PLATFORMS;

const pick = (values: Record<string, string>) => {
  const [platform, lang] = PLATFORMS[values.platform as Platform] as readonly [KbdPlatform, KbdLanguage];
  return { keys: KEYS[values.keys as Keys], platform, lang };
};

export default {
  name: 'kbd',
  title: 'Kbd',
  group: 'Content',
  useWhen:
    'A keycap naming a shortcut beside the control it runs: in a menu item, a tooltip, a hint line. Kbd for one key, KbdGroup for keys pressed together. It is decoration (aria-hidden): the control carries aria-keyshortcuts. Never a button.',
  source: 'registry/new-york/ui/kbd.tsx',
  rules: [
    'D-78 (proposed), roadmap spec 14: 20px high, 12/16 at 500 with tabular figures, --radius-sm, on --muted with --kbd-border',
    'D-78 (proposed): a Mac shows its symbols (⌘ ⌥ ⇧); elsewhere the words, in French Ctrl, Alt, Maj',
    'Δ-108 (proposed): --kbd-border is a literal 1px, so A\'s --border-width: 0 in panes cannot remove a keycap\'s edge',
    'Ban 11: a shortcut is said by the control (aria-keyshortcuts), never by the keycap alone',
  ],
  axes: [
    { name: 'keys', label: 'Keys', values: Object.keys(KEYS) },
    { name: 'platform', label: 'Platform', values: Object.keys(PLATFORMS) },
  ],
  states: ['rest'],
  notInMatrix: {
    'Hover, pressed, focus, disabled': 'Kbd is a label, not a control: it has no interactive state. The control it names has them.',
    'In a menu': 'MenuItem takes it as shortcut={<KbdGroup keys="mod+l" />}, shown on a fine pointer only (?component=menu).',
  },
  label: 'Keys',
  render: (cell) => {
    const { keys, platform, lang } = pick(cell.values);
    // One plain key is a Kbd with the key as its text; a named key or keys pressed together a KbdGroup.
    return keys === 'J' ? <Kbd platform={platform} lang={lang}>{keys}</Kbd> : <KbdGroup keys={keys} platform={platform} lang={lang} />;
  },
  staticTwin: {
    label: 'Static ud-kbd',
    classes: (values) => (KEYS[values.keys as Keys].includes('+') ? 'ud-kbd-group > ud-kbd' : 'ud-kbd'),
    render: (cell) => {
      const { keys, platform, lang } = pick(cell.values);
      const parts = keys.split('+').map((key) => kbdLabel(key, platform, lang));
      if (parts.length === 1) {
        return (
          <kbd className="ud-kbd" aria-hidden="true">
            {parts[0]}
          </kbd>
        );
      }
      return (
        <span className="ud-kbd-group" aria-hidden="true">
          {parts.map((part, index) => (
            <kbd key={`${part}-${index}`} className="ud-kbd">
              {part}
            </kbd>
          ))}
        </span>
      );
    },
  },
  measure: '[data-slot="kbd"], .ud-kbd',
} satisfies ComponentSpec;
