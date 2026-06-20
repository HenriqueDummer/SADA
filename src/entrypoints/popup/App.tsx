import { useMemo, useState } from 'react';
import {
  type AuditResponse,
  type AuditResults,
  type ExtensionMessage,
  type Severity,
} from '@/lib/messages';
import { AuditViolationsResult } from './AuditViolationsResult';
import { severities } from './severity';
import { SeveritySummaryCard } from './SeveritySummaryCard';

type AuditStatus = 'idle' | 'loading' | 'success' | 'error';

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
          <SeveritySummaryCard
            count={summary[severity]}
            key={severity}
            severity={severity}
          />
        ))}
      </section>

      <section className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
        <AuditViolationsResult error={error} results={results} status={status} />
      </section>
    </main>
  );
}
