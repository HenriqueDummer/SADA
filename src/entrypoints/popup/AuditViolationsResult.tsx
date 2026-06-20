import type { AuditResults } from '@/lib/messages';
import { severityLabels } from './severity';

interface AuditViolationsResultProps {
  error: string | null;
  results: AuditResults | null;
  status: 'idle' | 'loading' | 'success' | 'error';
}

export function AuditViolationsResult({
  error,
  results,
  status,
}: AuditViolationsResultProps) {
  if (status === 'idle') {
    return (
      <p className="text-sm leading-6 text-slate-600">
        Clique em analisar para executar o axe-core na aba atual.
      </p>
    );
  }

  if (status === 'error') {
    return (
      <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm leading-6 text-red-700">
        {error}
      </div>
    );
  }

  if (status !== 'success' || !results) {
    return null;
  }

  if (results.violations.length === 0) {
    return (
      <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm leading-6 text-emerald-700">
        Nenhum problema encontrado.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {results.violations.map((violation) => (
        <article
          className="rounded-md border border-slate-200 bg-white px-3 py-2"
          key={violation.id}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">
                {severityLabels[violation.impact]}
              </p>
              <h2 className="mt-1 text-sm font-semibold leading-5">
                {violation.help}
              </h2>
            </div>
            <span className="rounded border border-slate-200 px-2 py-1 text-xs text-slate-600">
              {violation.nodes.length}
            </span>
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-600">
            {violation.description}
          </p>
        </article>
      ))}
    </div>
  );
}
