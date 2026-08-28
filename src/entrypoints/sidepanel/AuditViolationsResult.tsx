import { useState } from "react";
import type { AuditResults, AuditViolation } from "@/lib/messages";
import { LocateIcon, SparkleIcon } from "./icons";
import {
  severityDotColors,
  severityLabels,
  severityTextColors,
} from "./severity";

interface AuditViolationsResultProps {
  error: string | null;
  onLocate: (violation: AuditViolation) => void;
  results: AuditResults | null;
  status: "loading" | "success" | "error";
}

export function AuditViolationsResult({
  error,
  onLocate,
  results,
  status,
}: AuditViolationsResultProps) {
  if (status === "error") {
    return (
      <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm leading-6 text-red-400">
        {error}
      </div>
    );
  }

  if (status !== "success" || !results) {
    return null;
  }

  if (results.violations.length === 0) {
    return (
      <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-sm leading-6 text-emerald-400">
        Nenhum problema encontrado.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {results.violations.map((violation) => (
        <ViolationCard
          key={violation.id}
          onLocate={onLocate}
          violation={violation}
        />
      ))}
    </div>
  );
}

interface ViolationCardProps {
  onLocate: (violation: AuditViolation) => void;
  violation: AuditViolation;
}

function ViolationCard({ onLocate, violation }: ViolationCardProps) {
  const [aiState, setAiState] = useState<"idle" | "pending">("idle");

  function handleExplain() {
    setAiState("pending");
    window.setTimeout(() => setAiState("idle"), 1500);
  }

  return (
    <article className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <span
            className={`h-1.5 w-1.5 rounded-full ${severityDotColors[violation.impact]}`}
          />
          <p
            className={`text-[11px] font-semibold uppercase tracking-wide ${severityTextColors[violation.impact]}`}
          >
            {severityLabels[violation.impact]}
          </p>
        </div>
        <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[11px] text-slate-400">
          {violation.nodes.length}
        </span>
      </div>

      <h2 className="mt-1.5 text-sm font-semibold leading-5 text-white">
        {violation.help}
      </h2>

      <p className="mt-1.5 text-xs leading-5 text-slate-400">
        {violation.description}
      </p>

      <div className="mt-3 flex gap-2">
        <button
          className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2 py-1.5 text-[11px] font-medium text-slate-200 transition hover:bg-white/10"
          onClick={() => onLocate(violation)}
          type="button"
        >
          <LocateIcon className="h-3.5 w-3.5" />
          Localizar na página
        </button>
        <button
          className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-violet-400/20 bg-violet-500/10 px-2 py-1.5 text-[11px] font-medium text-violet-300 transition hover:bg-violet-500/20"
          onClick={handleExplain}
          type="button"
        >
          <SparkleIcon className="h-3.5 w-3.5" />
          {aiState === "pending" ? "Em breve..." : "Explicar com IA"}
        </button>
      </div>
    </article>
  );
}
