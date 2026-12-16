// A job's activity as a Timeline (D-101 proposed), shared by the record's Activity tab (W4-27) and
// the queue's peek, where it is condensed (W4-29). Sample data only: see queue-data.ts.
import * as React from 'react';
import {
  ArrowRightLeft,
  Banknote,
  CalendarClock,
  CircleCheck,
  Clock,
  FilePlus2,
  Handshake,
  MessageSquare,
  PackageCheck,
  Play,
  Send,
  UserRound,
} from 'lucide-react';
import { instantAt } from '@/components/ui/date-core';
import { TimelineDay, TimelineHidden, TimelineItem, type TimelineTone, timelineDayLabel } from '@/components/ui/timeline';
import { type Activity, TODAY } from './queue-data';

// The showcase's day and hour: Friday 11 December 2026 at 12:00 in Toronto, so the page draws the
// same on any day, as the queue's due dates do.
export const ZONE = 'America/Toronto';
export const NOW = instantAt(TODAY, '12:00', ZONE)!.toISOString();

// An activity line's time, "Dec 2, 09:12", as an instant in the shop's zone; "Just now" is now. A
// month later than today's is last year's.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function whenOf(entry: Activity): { day: string; at: string } {
  const match = /^([A-Z][a-z]{2}) (\d{1,2}), (\d{2}:\d{2})$/.exec(entry.when);
  if (!match) return { day: TODAY, at: NOW };
  const month = MONTHS.indexOf(match[1]) + 1;
  const pad = (n: number) => String(n).padStart(2, '0');
  let year = Number(TODAY.slice(0, 4));
  if (`${year}-${pad(month)}-${pad(Number(match[2]))}` > TODAY) year -= 1;
  const day = `${year}-${pad(month)}-${pad(Number(match[2]))}`;
  return { day, at: (instantAt(day, match[3], ZONE) ?? new Date(NOW)).toISOString() };
}

// Each line's icon and tone, by what it says. Decoration only: the words carry the meaning (ban 11).
function markOf(entry: Activity): { icon: React.ReactNode; tone: TimelineTone } {
  const text = entry.text;
  if (text.startsWith('commented')) return { icon: <MessageSquare />, tone: 'neutral' };
  if (text.startsWith('created')) return { icon: <FilePlus2 />, tone: 'neutral' };
  if (text.startsWith('sent the quote')) return { icon: <Send />, tone: 'info' };
  if (text.startsWith('approved')) return { icon: <CircleCheck />, tone: 'success' };
  if (text.startsWith('recorded the payment') || text.startsWith('changed the payment')) return { icon: <Banknote />, tone: 'neutral' };
  if (text.startsWith('started production')) return { icon: <Play />, tone: 'neutral' };
  if (text.startsWith('marked the order ready')) return { icon: <PackageCheck />, tone: 'success' };
  if (text.startsWith('handed')) return { icon: <Handshake />, tone: 'success' };
  if (text.startsWith('gave it to')) return { icon: <UserRound />, tone: 'neutral' };
  if (text.startsWith('moved the due date')) return { icon: <CalendarClock />, tone: 'neutral' };
  if (text.startsWith('set the pickup time')) return { icon: <Clock />, tone: 'neutral' };
  return { icon: <ArrowRightLeft />, tone: 'neutral' };
}

type ActivityTimelineProps = {
  entries: Activity[];
  /** A comment's text, kept beside its activity line. */
  bodies?: Map<Activity, string>;
  /** The days' heading level: 3 on the record, 4 in the peek, under its section's h3. */
  level?: 3 | 4;
  /** A day of more lines than this folds its middle away. */
  fold?: number;
};

/** The activity by day, newest first; a day of more than `fold` lines folds its middle away. */
export function ActivityTimeline({ entries, bodies, level = 3, fold = 4 }: ActivityTimelineProps) {
  const days: { day: string; lines: Activity[] }[] = [];
  for (const entry of entries) {
    const { day } = whenOf(entry);
    const last = days[days.length - 1];
    if (last?.day === day) last.lines.push(entry);
    else days.push({ day, lines: [entry] });
  }
  const item = (entry: Activity, index: number) => {
    const { icon, tone } = markOf(entry);
    const body = bodies?.get(entry);
    return (
      <TimelineItem key={`${entry.when}-${entry.text}-${index}`} icon={icon} tone={tone} who={entry.who} what={entry.text} at={whenOf(entry).at} now={NOW} zone={ZONE}>
        {body ? <p className="or-comment-body">{body}</p> : null}
      </TimelineItem>
    );
  };
  return (
    <>
      {days.map(({ day, lines }) => (
        <TimelineDay key={day} label={timelineDayLabel(day, TODAY, 'en')} level={level}>
          {lines.length > fold ? (
            <>
              {lines.slice(0, 2).map(item)}
              <TimelineHidden>{lines.slice(2, -1).map((entry, index) => item(entry, index + 2))}</TimelineHidden>
              {item(lines[lines.length - 1], lines.length - 1)}
            </>
          ) : (
            lines.map(item)
          )}
        </TimelineDay>
      ))}
    </>
  );
}
