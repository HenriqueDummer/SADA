import { useEffect, useState } from 'react';
import type {
  AiExplanation,
  AuditResults,
  AuditViolation,
  ExplainResponse,
  ExtensionMessage,
} from '@/lib/messages';
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  LocateIcon,
  SparkleIcon,
} from './icons';
import {
  severityBadgeColors,
  severityDotColors,
  severityLabels,
  severityTextColors,
} from './severity';

interface AuditViolationsResultProps {
  error: string | null;
  onLocate: (target: string[]) => void;
  results: AuditResults | null;
  status: 'loading' | 'success' | 'error';
}

export function AuditViolationsResult({
  error,
  onLocate,
  results,
  status,
}: AuditViolationsResultProps) {
  const [expandedViolationId, setExpandedViolationId] = useState<
    string | null
  >(null);

  if (status === 'error') {
    return (
      <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm leading-6 text-red-400">
        {error}
      </div>
    );
  }

  if (status !== 'success' || !results) {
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
          isExpanded={expandedViolationId === violation.id}
          key={violation.id}
          onLocate={onLocate}
          onToggleExpanded={() =>
            setExpandedViolationId((current) =>
              current === violation.id ? null : violation.id,
            )
          }
          violation={violation}
        />
      ))}
    </div>
  );
}

interface ViolationCardProps {
  isExpanded: boolean;
  onLocate: (target: string[]) => void;
  onToggleExpanded: () => void;
  violation: AuditViolation;
}

type AiExplanationState =
  | { status: 'idle' }
  | { status: 'pending' }
  | { status: 'success'; explanation: AiExplanation }
  | { status: 'error'; message: string };

function ViolationCard({
  isExpanded,
  onLocate,
  onToggleExpanded,
  violation,
}: ViolationCardProps) {
  const [aiState, setAiState] = useState<AiExplanationState>({
    status: 'idle',
  });
  const [nodeIndex, setNodeIndex] = useState(0);

  useEffect(() => {
    setNodeIndex(0);
  }, [violation.nodes]);

  const totalNodes = violation.nodes.length;
  const currentIndex = Math.min(nodeIndex, totalNodes - 1);
  const currentNode = violation.nodes[currentIndex];

  useEffect(() => {
    setAiState({ status: 'idle' });
  }, [violation.id, currentIndex]);

  function handleToggleKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onToggleExpanded();
    }
  }

  async function handleExplain() {
    if (!currentNode) return;

    setAiState({ status: 'pending' });

    try {
      const response = (await browser.runtime.sendMessage({
        type: 'EXPLAIN_VIOLATION',
        payload: {
          ruleId: violation.id,
          impact: violation.impact,
          description: violation.description,
          html: currentNode.html,
        },
      } satisfies ExtensionMessage)) as ExplainResponse | undefined;

      if (!response || response.type === 'EXPLAIN_ERROR') {
        setAiState({
          status: 'error',
          message:
            response?.payload.message ??
            'Nao foi possivel gerar a explicacao com IA.',
        });
        return;
      }

      setAiState({ status: 'success', explanation: response.payload });
    } catch (error) {
      setAiState({
        status: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Nao foi possivel gerar a explicacao com IA.',
      });
    }
  }

  function goToPrevious() {
    setNodeIndex((index) => Math.max(0, index - 1));
  }

  function goToNext() {
    setNodeIndex((index) => Math.min(totalNodes - 1, index + 1));
  }

  return (
    <article className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-3">
      <div
        aria-expanded={isExpanded}
        className="cursor-pointer select-none"
        onClick={onToggleExpanded}
        onKeyDown={handleToggleKeyDown}
        role="button"
        tabIndex={0}
      >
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
          <div className="flex items-center gap-2">
            <span
              className={`rounded-md border px-1.5 py-0.5 text-[11px] font-medium ${severityBadgeColors[violation.impact]}`}
            >
              {totalNodes}
            </span>
            <ChevronDownIcon
              className={`h-3 w-3 text-slate-500 transition-transform duration-300 ${
                isExpanded ? 'rotate-180' : ''
              }`}
            />
          </div>
        </div>

        <h2 className="mt-1.5 text-sm font-semibold leading-5 text-white">
          {violation.help}
        </h2>

        <p className="mt-1.5 text-xs leading-5 text-slate-400">
          {violation.description}
        </p>
      </div>

      <div
        className="grid transition-[grid-template-rows] duration-300 ease-in-out"
        style={{ gridTemplateRows: isExpanded ? '1fr' : '0fr' }}
      >
        <div className="overflow-hidden">
          <div className="pt-3">
            {totalNodes > 1 && (
              <div className="flex items-center justify-between gap-2">
                <button
                  aria-label="Nó anterior"
                  className="rounded-md p-1 text-slate-400 transition hover:text-slate-100 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:text-slate-400"
                  disabled={currentIndex === 0}
                  onClick={goToPrevious}
                  type="button"
                >
                  <ChevronLeftIcon className="h-3 w-3" />
                </button>
                <p className="text-xs text-slate-400">
                  <span className="font-semibold text-white">
                    {currentIndex + 1}
                  </span>{' '}
                  de {totalNodes}
                </p>
                <button
                  aria-label="Próximo nó"
                  className="rounded-md p-1 text-slate-400 transition hover:text-slate-100 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:text-slate-400"
                  disabled={currentIndex === totalNodes - 1}
                  onClick={goToNext}
                  type="button"
                >
                  <ChevronRightIcon className="h-3 w-3" />
                </button>
              </div>
            )}

            {currentNode && (
              <div className={totalNodes > 1 ? 'mt-3' : undefined}>
                <p className="text-xs font-semibold text-white">Nó afetado</p>
                <pre className="mt-1.5 max-h-32 overflow-auto rounded-md border border-white/10 bg-black/30 p-2">
                  <code className="whitespace-pre-wrap break-all font-mono text-[11px] leading-5 text-fuchsia-300">
                    {currentNode.html}
                  </code>
                </pre>
              </div>
            )}

            <div className="mt-3 flex gap-2">
              <button
                className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2 py-1.5 text-[11px] font-medium text-slate-200 transition hover:bg-white/10"
                onClick={() => currentNode && onLocate(currentNode.target)}
                type="button"
              >
                <LocateIcon className="h-3.5 w-3.5" />
                Localizar na página
              </button>
              <button
                className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-violet-400/20 bg-violet-500/10 px-2 py-1.5 text-[11px] font-medium text-violet-300 transition hover:bg-violet-500/20 disabled:cursor-wait disabled:opacity-60"
                disabled={aiState.status === 'pending'}
                onClick={handleExplain}
                type="button"
              >
                <SparkleIcon className="h-3.5 w-3.5" />
                {aiState.status === 'pending'
                  ? 'Analisando...'
                  : 'Explicar com IA'}
              </button>
            </div>

            {aiState.status === 'error' && (
              <div className="mt-3 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs leading-5 text-red-400">
                {aiState.message}
              </div>
            )}

            {aiState.status === 'success' && (
              <div className="mt-3 space-y-3 rounded-lg border border-violet-400/20 bg-violet-500/5 p-3">
                <ExplanationSection title="O que está errado">
                  {aiState.explanation.whatIsTheProblem}
                </ExplanationSection>
                <ExplanationSection title="Impacto para pessoas com deficiência">
                  {aiState.explanation.impactOnDisabledUsers}
                </ExplanationSection>
                <ExplanationSection title="Como corrigir">
                  {aiState.explanation.howToFix}
                </ExplanationSection>
                <div>
                  <p className="text-xs font-semibold text-white">
                    Exemplo corrigido
                  </p>
                  <pre className="mt-1.5 max-h-32 overflow-auto rounded-md border border-white/10 bg-black/30 p-2">
                    <code className="whitespace-pre-wrap break-all font-mono text-[11px] leading-5 text-emerald-300">
                      {aiState.explanation.correctedCodeExample}
                    </code>
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

interface ExplanationSectionProps {
  children: string;
  title: string;
}

function ExplanationSection({ children, title }: ExplanationSectionProps) {
  return (
    <div>
      <p className="text-xs font-semibold text-white">{title}</p>
      <p className="mt-1 text-xs leading-5 text-slate-300">{children}</p>
    </div>
  );
}
