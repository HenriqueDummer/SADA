import type { Severity } from '@/lib/messages';
import { severityLabels, severityStyles } from './severity';

interface SeveritySummaryCardProps {
  count: number;
  severity: Severity;
}

export function SeveritySummaryCard({
  count,
  severity,
}: SeveritySummaryCardProps) {
  return (
    <div
      className={`rounded-md border px-3 py-2 ${severityStyles[severity]}`}
    >
      <p className="text-xs font-medium">{severityLabels[severity]}</p>
      <p className="mt-1 text-xl font-semibold leading-6">{count}</p>
    </div>
  );
}
