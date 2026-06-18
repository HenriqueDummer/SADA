import type { AuditResponse, ExtensionMessage } from '@/lib/messages';

const CONTENT_SCRIPT_FILE = '/content-scripts/content.js';

export default defineBackground(() => {
  browser.runtime.onMessage.addListener(
    async (message: ExtensionMessage): Promise<AuditResponse | undefined> => {
      if (message.type !== 'START_AUDIT') return undefined;

      return startAudit();
    },
  );
});

async function startAudit(): Promise<AuditResponse> {
  const [tab] = await browser.tabs.query({
    active: true,
    currentWindow: true,
  });

  if (!tab?.id || !isAuditableUrl(tab.url)) {
    return {
      type: 'AUDIT_ERROR',
      payload: { message: 'Esta pagina nao pode ser auditada.' },
    };
  }

  try {
    await browser.scripting.executeScript({
      target: { tabId: tab.id },
      files: [CONTENT_SCRIPT_FILE],
    });

    const response = await browser.tabs.sendMessage(tab.id, {
      type: 'RUN_AXE',
    } satisfies ExtensionMessage);

    return response as AuditResponse;
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Nao foi possivel iniciar a auditoria.';

    return {
      type: 'AUDIT_ERROR',
      payload: { message },
    };
  }
}

function isAuditableUrl(url?: string): boolean {
  if (!url) return false;

  return /^https?:\/\//.test(url);
}
