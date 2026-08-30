import type { Severity } from '@/lib/messages';

export const severityLabels: Record<Severity, string> = {
  critical: 'Crítico',
  serious: 'Sério',
  moderate: 'Moderado',
  minor: 'Menor',
};

export const severities: Severity[] = [
  'critical',
  'serious',
  'moderate',
  'minor',
];

export const severityTextColors: Record<Severity, string> = {
  critical: 'text-red-500',
  serious: 'text-orange-500',
  moderate: 'text-yellow-400',
  minor: 'text-slate-400',
};

export const severityDotColors: Record<Severity, string> = {
  critical: 'bg-red-500',
  serious: 'bg-orange-500',
  moderate: 'bg-yellow-400',
  minor: 'bg-slate-400',
};

export const severityBadgeColors: Record<Severity, string> = {
  critical: 'border-red-500/20 bg-red-500/10 text-red-400',
  serious: 'border-orange-500/20 bg-orange-500/10 text-orange-400',
  moderate: 'border-yellow-400/20 bg-yellow-400/10 text-yellow-300',
  minor: 'border-slate-400/20 bg-slate-400/10 text-slate-300',
};
