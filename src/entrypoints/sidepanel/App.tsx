import { useMemo, useState } from 'react';
import {
  type AuditResponse,
  type AuditResults,
  type AuditViolation,
  type ExtensionMessage,
  type Severity,
} from '@/lib/messages';
import { AuditViolationsResult } from './AuditViolationsResult';
import { LocateIcon, SearchIcon } from './icons';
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

  async function handleLocate(violation: AuditViolation) {
    const target = violation.nodes[0]?.target;
    if (!target) return;

    await browser.runtime.sendMessage({
      type: 'HIGHLIGHT_NODE',
      payload: { target },
    } satisfies ExtensionMessage);
  }

  return (
    <main className="flex min-h-screen w-full flex-col bg-[#0b0b12] text-slate-100">
      <header className="border-b border-white/10 px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-semibold leading-6 text-white">
              SADA
            </h1>
            <p className="text-xs leading-5 text-slate-400">
              Auditoria de acessibilidade
            </p>
          </div>
          <span className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-medium text-slate-300">
            MV3
          </span>
        </div>
      </header>

      <section className="border-b border-white/10 px-4 py-3">
        <button
          className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-violet-600 px-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-500 disabled:cursor-wait disabled:bg-violet-800"
          disabled={status === 'loading'}
          onClick={handleAudit}
          type="button"
        >
          <SearchIcon className="h-4 w-4" />
          {status === 'loading' ? 'Analisando...' : 'Analisar página'}
        </button>
      </section>

      {status === 'idle' ? (
        <section className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
          <LocateIcon className="h-8 w-8 text-slate-600" />
          <p className="max-w-[220px] text-sm leading-6 text-slate-400">
            Clique em{' '}
            <span className="font-semibold text-slate-200">
              Analisar página
            </span>{' '}
            para iniciar a análise na página atual
          </p>
        </section>
      ) : (
        <>
          <section className="grid grid-cols-4 gap-2 border-b border-white/10 px-4 py-3">
            {severities.map((severity) => (
              <SeveritySummaryCard
                count={summary[severity]}
                key={severity}
                severity={severity}
              />
            ))}
          </section>

          <section className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
            <h2 className="mb-2 text-sm font-semibold text-white">
              Problemas encontrados
            </h2>
            <AuditViolationsResult
              error={error}
              onLocate={handleLocate}
              results={results}
              status={status}
            />
          </section>
        </>
      )}
    </main>
  );
}
