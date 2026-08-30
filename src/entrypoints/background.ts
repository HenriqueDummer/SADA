import { explainViolation } from "@/lib/gemini";
import type {
  AuditResponse,
  ExplainResponse,
  ExplainViolationPayload,
  ExtensionMessage,
  HighlightResponse,
} from "@/lib/messages";

const CONTENT_SCRIPT_FILE = "/content-scripts/content.js";

export default defineBackground(() => {
  enableSidePanelOnActionClick();

  browser.runtime.onMessage.addListener(
    async (
      message: ExtensionMessage,
    ): Promise<
      AuditResponse | HighlightResponse | ExplainResponse | undefined
    > => {
      if (message.type === "START_AUDIT") {
        return startAudit();
      }

      if (message.type === "HIGHLIGHT_NODE") {
        return highlightNode(message.payload.target);
      }

      if (message.type === "EXPLAIN_VIOLATION") {
        return explainViolationMessage(message.payload);
      }

      return undefined;
    },
  );
});

function enableSidePanelOnActionClick() {
  const chromeSidePanel = (
    globalThis as {
      chrome?: {
        sidePanel?: {
          setPanelBehavior: (options: {
            openPanelOnActionClick: boolean;
          }) => Promise<void>;
        };
      };
    }
  ).chrome?.sidePanel;

  chromeSidePanel
    ?.setPanelBehavior({ openPanelOnActionClick: true })
    .catch((error) => {
      console.error(
        "[SADA] Nao foi possivel configurar o painel lateral.",
        error,
      );
    });
}

async function startAudit(): Promise<AuditResponse> {
  const [tab] = await browser.tabs.query({
    active: true,
    currentWindow: true,
  });

  if (!tab?.id || !isAuditableUrl(tab.url)) {
    return {
      type: "AUDIT_ERROR",
      payload: { message: "Esta pagina nao pode ser auditada." },
    };
  }

  try {
    await browser.scripting.executeScript({
      target: { tabId: tab.id },
      files: [CONTENT_SCRIPT_FILE],
    });

    const response = await sendRunAxeMessage(tab.id);

    return response as AuditResponse;
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Nao foi possivel iniciar a auditoria.";

    return {
      type: "AUDIT_ERROR",
      payload: { message },
    };
  }
}

async function highlightNode(target: string[]): Promise<HighlightResponse> {
  const [tab] = await browser.tabs.query({
    active: true,
    currentWindow: true,
  });

  if (!tab?.id || !isAuditableUrl(tab.url)) {
    return {
      type: "HIGHLIGHT_ERROR",
      payload: { message: "Esta pagina nao pode ser inspecionada." },
    };
  }

  try {
    const response = await browser.tabs.sendMessage(tab.id, {
      type: "HIGHLIGHT_NODE",
      payload: { target },
    } satisfies ExtensionMessage);

    return response as HighlightResponse;
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Nao foi possivel localizar o elemento na pagina.";

    return {
      type: "HIGHLIGHT_ERROR",
      payload: { message },
    };
  }
}

async function sendRunAxeMessage(tabId: number): Promise<unknown> {
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await browser.tabs.sendMessage(tabId, {
        type: "RUN_AXE",
      } satisfies ExtensionMessage);
    } catch (error) {
      const isConnectionError =
        error instanceof Error &&
        error.message.includes("Could not establish connection");

      if (!isConnectionError || attempt === maxAttempts) {
        throw error;
      }

      await new Promise((resolve) => setTimeout(resolve, attempt * 150));
    }
  }
}

async function explainViolationMessage(
  payload: ExplainViolationPayload,
): Promise<ExplainResponse> {
  try {
    const explanation = await explainViolation(payload);

    return { type: "EXPLAIN_DONE", payload: explanation };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Nao foi possivel gerar a explicacao com IA.";

    return { type: "EXPLAIN_ERROR", payload: { message } };
  }
}

function isAuditableUrl(url?: string): boolean {
  if (!url) return false;

  return /^https?:\/\//.test(url);
}
