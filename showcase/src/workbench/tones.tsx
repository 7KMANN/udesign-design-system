import type { ReactNode } from 'react';
import { Check, Circle, Clock, Cog, Info, Star, TriangleAlert } from 'lucide-react';
import type { UDesignTone } from '@/components/ui/badge';

/**
 * The tone grids' rows (Badge, StatusBadge, Alert): the seven tones the registry ships, each with a
 * word that says the state, so a tone is never read by its colour alone (ban 11), and an icon a
 * status may carry beside the word.
 */
export const TONES = ['neutral', 'info', 'success', 'warning', 'danger', 'progress', 'brand'] as const satisfies readonly UDesignTone[];

export type Tone = (typeof TONES)[number];

const TONE_WORD: Record<Tone, string> = {
  neutral: 'Draft',
  info: 'Proof sent',
  success: 'Paid',
  warning: 'Due soon',
  danger: 'Late',
  progress: 'In production',
  brand: 'New',
};

const TONE_ICON: Record<Tone, typeof Check> = {
  neutral: Circle,
  info: Info,
  success: Check,
  warning: Clock,
  danger: TriangleAlert,
  progress: Cog,
  brand: Star,
};

export const toneWord = (tone: string): string => TONE_WORD[tone as Tone] ?? tone;

/** The tone's icon, hidden from assistive technology: the word beside it carries the state. */
export function toneIcon(tone: string, className: string): ReactNode {
  const Icon = TONE_ICON[tone as Tone] ?? Circle;
  return <Icon aria-hidden="true" className={className} />;
}
