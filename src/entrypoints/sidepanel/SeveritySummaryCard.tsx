import type { Severity } from "@/lib/messages";
import { severityLabels, severityTextColors } from "./severity";

interface SeveritySummaryCardProps {
  count: number;
  severity: Severity;
}

export function SeveritySummaryCard({
  count,
  severity,
}: SeveritySummaryCardProps) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.03] px-2 py-2.5 text-center">
      <p className={`text-[11px] font-medium ${severityTextColors[severity]}`}>
        {severityLabels[severity]}
      </p>
      <p
        className={`mt-1 text-xl font-semibold leading-6 ${severityTextColors[severity]}`}
      >
        {count}
      </p>
    </div>
  );
}
