import type { Severity } from '@/lib/messages';

export const severityLabels: Record<Severity, string> = {
  critical: 'Crítico',
  serious: 'Sério',
  moderate: 'Moderado',
  minor: 'Menor',
};

export const severityStyles: Record<Severity, string> = {
  critical: 'bg-red-50 text-red-700 border-red-200',
  serious: 'bg-orange-50 text-orange-700 border-orange-200',
  moderate: 'bg-yellow-50 text-yellow-800 border-yellow-200',
  minor: 'bg-blue-50 text-blue-700 border-blue-200',
};

export const severities: Severity[] = [
  'critical',
  'serious',
  'moderate',
  'minor',
];
