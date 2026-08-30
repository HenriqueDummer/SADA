import type { AiExplanation, ExplainViolationPayload } from './messages';

const GEMINI_MODEL = 'gemini-3.6-flash';
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const REQUEST_TIMEOUT_MS = 60_000;
const MAX_ATTEMPTS = 3;

const EXPLANATION_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    whatIsTheProblem: {
      type: 'STRING',
      description:
        'Explicação em 1-2 frases simples, sem jargão técnico, do que está incorreto no elemento.',
    },
    impactOnDisabledUsers: {
      type: 'STRING',
      description:
        'Explicação concreta de como o problema impede ou dificulta o uso do site por pessoas com deficiência, citando o tipo de usuário afetado.',
    },
    howToFix: {
      type: 'STRING',
      description: 'Explicação do ajuste necessário em linguagem simples.',
    },
    correctedCodeExample: {
      type: 'STRING',
      description: 'O trecho HTML fornecido, já reescrito e corrigido.',
    },
  },
  required: [
    'whatIsTheProblem',
    'impactOnDisabledUsers',
    'howToFix',
    'correctedCodeExample',
  ],
};

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
  promptFeedback?: { blockReason?: string };
}

export async function explainViolation(
  payload: ExplainViolationPayload,
): Promise<AiExplanation> {
  const apiKey = import.meta.env.WXT_GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('Chave da API Gemini nao configurada.');
  }

  const body = JSON.stringify({
    contents: [{ parts: [{ text: buildPrompt(payload) }] }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: EXPLANATION_RESPONSE_SCHEMA,
      thinkingConfig: { thinkingLevel: 'low' },
    },
  });

  const data = await requestWithRetry(apiKey, body);
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (typeof text !== 'string') {
    const blockReason = data?.promptFeedback?.blockReason;

    throw new Error(
      blockReason
        ? `A IA bloqueou a resposta (${blockReason}).`
        : 'Resposta da IA em formato inesperado.',
    );
  }

  try {
    return JSON.parse(text) as AiExplanation;
  } catch {
    throw new Error('Nao foi possivel interpretar a resposta da IA.');
  }
}

async function requestWithRetry(
  apiKey: string,
  body: string,
): Promise<GeminiResponse> {
  let lastError = new Error('Nao foi possivel consultar a IA.');

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let response: Response;

    try {
      response = await fetch(GEMINI_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body,
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (error) {
      lastError =
        error instanceof DOMException && error.name === 'TimeoutError'
          ? new Error('Tempo esgotado ao consultar a IA.')
          : new Error('Nao foi possivel conectar a API da IA.');

      continue;
    }

    if (response.ok) {
      return (await response.json()) as GeminiResponse;
    }

    const errorBody = (await response.json().catch(() => undefined)) as
      | { error?: { message?: string } }
      | undefined;
    const detail = errorBody?.error?.message;

    lastError = new Error(
      detail
        ? `Falha ao consultar a IA: ${detail}`
        : `Falha ao consultar a IA (HTTP ${response.status}).`,
    );

    const isTransient = response.status === 429 || response.status >= 500;

    if (!isTransient) {
      throw lastError;
    }

    if (attempt < MAX_ATTEMPTS) {
      await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
    }
  }

  throw lastError;
}

function buildPrompt({
  ruleId,
  impact,
  description,
  html,
}: ExplainViolationPayload): string {
  return `Você é um especialista em acessibilidade web (WCAG 2.2), explicando
problemas de acessibilidade para um(a) desenvolvedor(a) iniciante,
em português, de forma simples e direta.

Dados da violação detectada pelo axe-core:
- Regra violada: ${ruleId}
- Nível de impacto: ${impact}
- Descrição técnica: "${description}"
- Trecho HTML do elemento: ${html}

Responda em formato JSON, com exatamente os campos abaixo:
{
  "whatIsTheProblem": string,
  // Explique em 1-2 frases simples, sem jargão técnico,
  // o que está incorreto neste elemento.
  "impactOnDisabledUsers": string,
  // Explique de forma concreta como esse problema impede ou
  // dificulta o uso do site por pessoas com deficiência
  // (ex.: usuários de leitor de tela, baixa visão, navegação
  // por teclado). Cite o tipo de usuário afetado.
  "howToFix": string,
  // Explique o ajuste necessário em linguagem simples.
  "correctedCodeExample": string
  // Reescreva o trecho HTML fornecido já corrigido.
}

Não inclua texto fora do JSON. Não use termos técnicos sem explicá-los.`;
}
