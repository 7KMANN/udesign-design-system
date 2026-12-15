import { CircleCheck, FilePlus2, MessageSquare, Truck, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Timeline, TimelineComment, TimelineDay, TimelineHidden, TimelineItem, timelineDayLabel } from '@/components/ui/timeline';
import { examplePage } from '../example-kit';
import type { ComponentSpec } from '../types';

// Wave 4 slice 4 (W4-26, D-101 proposed): what happened to a record, and the comments on it. Every
// time reads now as Friday 11 December 2026 at 12:00 in Toronto, so the page draws the same on any
// day. The static twin writes the same classes, its times as the words the generator wrote.
const NOW = '2026-12-11T17:00:00Z';
const ZONE = 'America/Toronto';
const TODAY = '2026-12-11';

const Feed = ({ condensed = false, lang = 'en' as 'en' | 'fr', narrow = false }) => (
  <div lang={lang} style={{ maxWidth: narrow ? '20rem' : '36rem' }}>
    <Timeline condensed={condensed}>
      <TimelineDay label={timelineDayLabel(TODAY, TODAY, lang)}>
        <TimelineItem
          icon={<CircleCheck />}
          tone="success"
          who="Maya"
          what={lang === 'fr' ? 'a changé le statut à Prêt' : 'changed the status to Ready'}
          at="2026-12-11T14:00:00Z"
          now={NOW}
          zone={ZONE}
        />
        <TimelineItem
          icon={<MessageSquare />}
          who="Jules"
          what={lang === 'fr' ? 'a commenté' : 'commented'}
          at="2026-12-11T13:10:00Z"
          now={NOW}
          zone={ZONE}
          actions={condensed ? undefined : <Button variant="ghost" size="compact">{lang === 'fr' ? 'Répondre' : 'Reply'}</Button>}
        >
          <p style={{ margin: 0, color: 'var(--muted-foreground)' }}>
            {lang === 'fr' ? 'Le client veut le fil argent, pas le blanc.' : 'The client wants the silver thread, not the white.'}
          </p>
        </TimelineItem>
      </TimelineDay>
      <TimelineDay label={timelineDayLabel('2026-12-09', TODAY, lang)}>
        <TimelineItem icon={<UserRound />} who="Jules" what={lang === 'fr' ? 'a assigné Maya' : 'assigned Maya'} at="2026-12-09T15:00:00Z" now={NOW} zone={ZONE} />
        <TimelineHidden>
          <TimelineItem icon={<Truck />} who="Kaleb" what={lang === 'fr' ? 'a reçu les tuques' : 'received the toques'} at="2026-12-09T14:00:00Z" now={NOW} zone={ZONE} />
          <TimelineItem icon={<FilePlus2 />} who="Jules" what={lang === 'fr' ? 'a joint la maquette' : 'attached the mockup'} at="2026-12-09T13:30:00Z" now={NOW} zone={ZONE} />
        </TimelineHidden>
        <TimelineItem icon={<FilePlus2 />} tone="info" who="Jules" what={lang === 'fr' ? 'a créé la commande' : 'created the order'} at="2026-12-09T13:00:00Z" now={NOW} zone={ZONE} />
      </TimelineDay>
      {condensed ? null : (
        <TimelineComment>
          <Textarea aria-label={lang === 'fr' ? 'Commentaire' : 'Comment'} placeholder={lang === 'fr' ? 'Écrire un commentaire' : 'Write a comment'} rows={2} />
        </TimelineComment>
      )}
    </Timeline>
  </div>
);

const STATIC_FEED = (
  <div className="ud-timeline" style={{ maxWidth: '36rem' }}>
    <section className="ud-timeline-day">
      <h3>Today</h3>
      <ol className="ud-timeline-items">
        <li className="ud-timeline-item">
          <span className="ud-timeline-badge" data-tone="success" aria-hidden="true">
            <CircleCheck />
          </span>
          <div className="ud-timeline-body">
            <p className="ud-timeline-text">
              <span className="ud-timeline-who">Maya</span> changed the status to Ready{' '}
              <time className="ud-timeline-time" dateTime="2026-12-11T14:00:00Z" title="Friday, December 11, 2026 at 9:00 a.m.">
                3 hours ago
              </time>
            </p>
          </div>
        </li>
        <li className="ud-timeline-item">
          <span className="ud-timeline-badge" data-tone="neutral" aria-hidden="true">
            <MessageSquare />
          </span>
          <div className="ud-timeline-body">
            <p className="ud-timeline-text">
              <span className="ud-timeline-who">Jules</span> commented{' '}
              <time className="ud-timeline-time" dateTime="2026-12-11T13:10:00Z" title="Friday, December 11, 2026 at 8:10 a.m.">
                3 hours ago
              </time>
            </p>
            <div className="ud-timeline-actions">
              <a className="ud-btn ud-btn-ghost" href="#reply">
                Reply
              </a>
            </div>
            <div className="ud-timeline-more">
              <p style={{ margin: 0, color: 'var(--muted-foreground)' }}>The client wants the silver thread, not the white.</p>
            </div>
          </div>
        </li>
      </ol>
    </section>
  </div>
);

export default examplePage({
  name: 'timeline',
  title: 'Timeline',
  group: 'Content',
  useWhen:
    'What happened to a record and the comments on it, in its Activity tab or a peek (condensed): days over events, each who, what and when. A list of records is a list; a single status is a StatusBadge.',
  source: 'registry/new-york/ui/timeline.tsx',
  rules: [
    'D-101 (proposed): each day an <h3> over an <ol>; a 32px badge (16 condensed) on a 2px --border thread',
    'Ban 11: the words carry the meaning; the icon and its tone are decoration (aria-hidden)',
    'D-70 and D-71: no line between events, no card',
    'Hidden events: aria-expanded, shown in place, the focus on the first',
    'Under 28rem of column the actions drop under the text',
  ],
  examples: [
    { name: 'A record\'s activity', render: () => <Feed />, static: () => STATIC_FEED },
    { name: 'Condensed, in a peek', render: () => <Feed condensed />, static: 'The same classes with data-condensed on ud-timeline.' },
    { name: 'A narrow column', render: () => <Feed narrow />, static: 'The same classes: the container query drops the actions under the text.' },
    { name: 'In French', render: () => <Feed lang="fr" />, static: 'The same classes, the words in French.' },
  ],
  staticLabel: 'Static ud-timeline',
  staticClasses: () => 'ud-timeline',
  measure: '.ud-timeline-badge',
}) satisfies ComponentSpec;
