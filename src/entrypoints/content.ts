import type { Locale, Result as AxeResult, AxeResults } from "axe-core";
import axe from "axe-core";
import ptBR from "axe-core/locales/pt_BR.json";
import type {
	AuditResponse,
	AuditResults,
	AuditViolation,
	ExtensionMessage,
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
			async (message: ExtensionMessage): Promise<AuditResponse | undefined> => {
				if (message.type !== "RUN_AXE") return undefined;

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
			},
		);
	},
});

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
