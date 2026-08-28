import type { Severity } from "@/lib/messages";

export const severityLabels: Record<Severity, string> = {
  critical: "Crítico",
  serious: "Sério",
  moderate: "Moderado",
  minor: "Menor",
};

export const severities: Severity[] = [
  "critical",
  "serious",
  "moderate",
  "minor",
];

export const severityTextColors: Record<Severity, string> = {
  critical: "text-red-500",
  serious: "text-orange-500",
  moderate: "text-yellow-400",
  minor: "text-slate-400",
};

export const severityDotColors: Record<Severity, string> = {
  critical: "bg-red-500",
  serious: "bg-orange-500",
  moderate: "bg-yellow-400",
  minor: "bg-slate-400",
};
