import type { UDesignTone } from '@/components/ui/badge';

/**
 * The tone grids' rows (Badge, StatusBadge, Alert): the seven tones the registry ships, each with a
 * word that says the state, so a tone is never read by its colour alone (ban 11). The icon is the
 * tone's own, chosen once in badge.tsx (toneIcons, D-72): Badge B, Alert and the toast draw it, so
 * the grids bring none of their own (Δ-115).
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

export const toneWord = (tone: string): string => TONE_WORD[tone as Tone] ?? tone;
