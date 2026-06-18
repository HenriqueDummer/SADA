import { useMemo, useState } from 'react';
import type {
  AuditResponse,
  AuditResults,
  ExtensionMessage,
  Severity,
} from '@/lib/messages';

type AuditStatus = 'idle' | 'loading' | 'success' | 'error';

const severityLabels: Record<Severity, string> = {
  critical: 'Crítico',
  serious: 'Sério',
  moderate: 'Moderado',
  minor: 'Menor',
};

const severityStyles: Record<Severity, string> = {
  critical: 'bg-red-50 text-red-700 border-red-200',
  serious: 'bg-orange-50 text-orange-700 border-orange-200',
  moderate: 'bg-yellow-50 text-yellow-800 border-yellow-200',
  minor: 'bg-blue-50 text-blue-700 border-blue-200',
};

const severities: Severity[] = ['critical', 'serious', 'moderate', 'minor'];

export default function App() {
  const [status, setStatus] = useState<AuditStatus>('idle');
  const [results, setResults] = useState<AuditResults | null>(null);
  const [error, setError] = useState<string | null>(null);

  const summary = useMemo(() => {
    return severities.reduce(
      (counts, severity) => {
        counts[severity] =
          results?.violations.filter((item) => item.impact === severity)
            .length ?? 0;
        return counts;
      },
      {
        critical: 0,
        serious: 0,
        moderate: 0,
        minor: 0,
      } satisfies Record<Severity, number>,
    );
  }, [results]);

  async function handleAudit() {
    setStatus('loading');
    setError(null);

    const response = (await browser.runtime.sendMessage({
      type: 'START_AUDIT',
    } satisfies ExtensionMessage)) as AuditResponse;

    if (response.type === 'AUDIT_ERROR') {
      setStatus('error');
      setResults(null);
      setError(response.payload.message);
      return;
    }

    setStatus('success');
    setResults(response.payload);
  }

  return (
    <main className="flex min-h-[520px] w-[380px] flex-col bg-slate-50 text-slate-950">
      <header className="border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-semibold leading-6">SADA</h1>
            <p className="text-xs leading-5 text-slate-500">
              Auditoria de acessibilidade
            </p>
          </div>
          <span className="rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600">
            MV3
          </span>
        </div>
      </header>

      <section className="border-b border-slate-200 bg-white px-4 py-3">
        <button
          className="h-10 w-full rounded-md bg-slate-950 px-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-wait disabled:bg-slate-400"
          disabled={status === 'loading'}
          type="button"
          onClick={handleAudit}
        >
          {status === 'loading' ? 'Analisando...' : 'Analisar página'}
        </button>
      </section>

      <section className="grid grid-cols-2 gap-2 border-b border-slate-200 bg-white px-4 py-3">
        {severities.map((severity) => (
          <div
            className={`rounded-md border px-3 py-2 ${severityStyles[severity]}`}
            key={severity}
          >
            <p className="text-xs font-medium">{severityLabels[severity]}</p>
            <p className="mt-1 text-xl font-semibold leading-6">
              {summary[severity]}
            </p>
          </div>
        ))}
      </section>

      <section className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
        {status === 'idle' && (
          <p className="text-sm leading-6 text-slate-600">
            Clique em analisar para executar o axe-core na aba atual.
          </p>
        )}

        {status === 'error' && (
          <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm leading-6 text-red-700">
            {error}
          </div>
        )}

        {status === 'success' && results?.violations.length === 0 && (
          <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm leading-6 text-emerald-700">
            Nenhum problema encontrado.
          </div>
        )}

        {status === 'success' && results && results.violations.length > 0 && (
          <div className="space-y-2">
            {results.violations.slice(0, 10).map((violation) => (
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
        )}
      </section>
    </main>
  );
}
