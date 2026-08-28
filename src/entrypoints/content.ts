import type { Locale, Result as AxeResult, AxeResults } from "axe-core";
import axe from "axe-core";
import ptBR from "axe-core/locales/pt_BR.json";
import type {
  AuditResponse,
  AuditResults,
  AuditViolation,
  ExtensionMessage,
  HighlightResponse,
  Severity,
} from "@/lib/messages";

declare global {
  interface Window {
    __SADA_CONTENT_SCRIPT_READY__?: boolean;
  }
}

const ptBRFailureSummaries = {
  any: {
    failureMessage(checks: string[]) {
      let out = "Corrija qualquer um dos itens a seguir:";
      for (const check of checks) {
        out += `\n  ${check.split("\n").join("\n  ")}`;
      }
      return out;
    },
  },
  none: {
    failureMessage(checks: string[]) {
      let out = "Corrija todos os itens a seguir:";
      for (const check of checks) {
        out += `\n  ${check.split("\n").join("\n  ")}`;
      }
      return out;
    },
  },
};

const ptBRIncompleteFallbackMessage =
  "O axe nao conseguiu identificar o motivo. Utilize o inspetor de elementos para investigar!";

export default defineContentScript({
  registration: "runtime",
  main() {
    if (window.__SADA_CONTENT_SCRIPT_READY__) return;
    window.__SADA_CONTENT_SCRIPT_READY__ = true;
    axe.configure({
      locale: {
        ...ptBR,
        failureSummaries: ptBRFailureSummaries,
        incompleteFallbackMessage: ptBRIncompleteFallbackMessage,
      } as unknown as Locale,
    });

    browser.runtime.onMessage.addListener(
      async (
        message: ExtensionMessage,
      ): Promise<AuditResponse | HighlightResponse | undefined> => {
        if (message.type === "RUN_AXE") {
          try {
            const results = await axe.run(document);

            return {
              type: "AUDIT_DONE",
              payload: mapAxeResults(results),
            };
          } catch (error) {
            const detail =
              error instanceof Error
                ? error.message
                : "Nao foi possivel executar o axe-core.";

            return {
              type: "AUDIT_ERROR",
              payload: { message: detail },
            };
          }
        }

        if (message.type === "HIGHLIGHT_NODE") {
          return highlightNode(message.payload.target);
        }

        return undefined;
      },
    );
  },
});

function highlightNode(target: string[]): HighlightResponse {
  const selector = target[target.length - 1];

  if (!selector) {
    return {
      type: "HIGHLIGHT_ERROR",
      payload: { message: "Elemento sem seletor valido." },
    };
  }

  try {
    const element = document.querySelector<HTMLElement>(selector);

    if (!element) {
      return {
        type: "HIGHLIGHT_ERROR",
        payload: { message: "Elemento nao encontrado na pagina." },
      };
    }

    element.scrollIntoView({ behavior: "smooth", block: "center" });

    const previousOutline = element.style.outline;
    const previousOutlineOffset = element.style.outlineOffset;
    const previousTransition = element.style.transition;

    element.style.transition = "outline-color 0.15s ease";
    element.style.outline = "3px solid #a855f7";
    element.style.outlineOffset = "2px";

    window.setTimeout(() => {
      element.style.outline = previousOutline;
      element.style.outlineOffset = previousOutlineOffset;
      element.style.transition = previousTransition;
    }, 2000);

    return { type: "HIGHLIGHT_DONE" };
  } catch (error) {
    const detail =
      error instanceof Error
        ? error.message
        : "Nao foi possivel localizar o elemento.";

    return {
      type: "HIGHLIGHT_ERROR",
      payload: { message: detail },
    };
  }
}

function mapAxeResults(results: AxeResults): AuditResults {
  return {
    url: results.url,
    timestamp: results.timestamp,
    violations: results.violations
      .map(mapViolation)
      .filter((violation): violation is AuditViolation => Boolean(violation)),
    passesCount: results.passes.length,
    incompleteCount: results.incomplete.length,
    inapplicableCount: results.inapplicable.length,
  };
}

function mapViolation(result: AxeResult): AuditViolation | undefined {
  const impact = normalizeImpact(result.impact);

  if (!impact) return undefined;

  return {
    id: result.id,
    impact,
    description: result.description,
    help: result.help,
    helpUrl: result.helpUrl,
    nodes: result.nodes.map((node) => ({
      target: node.target.map(String),
      html: node.html,
      failureSummary: node.failureSummary,
    })),
  };
}

function normalizeImpact(impact?: string | null): Severity | undefined {
  if (
    impact === "critical" ||
    impact === "serious" ||
    impact === "moderate" ||
    impact === "minor"
  ) {
    return impact;
  }

  return undefined;
}
