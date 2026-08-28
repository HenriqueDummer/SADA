export type Severity = 'critical' | 'serious' | 'moderate' | 'minor';

export interface AuditNode {
  target: string[];
  html: string;
  failureSummary?: string;
}

export interface AuditViolation {
  id: string;
  impact: Severity;
  description: string;
  help: string;
  helpUrl: string;
  nodes: AuditNode[];
}

export interface AuditResults {
  url: string;
  timestamp: string;
  violations: AuditViolation[];
  passesCount: number;
  incompleteCount: number;
  inapplicableCount: number;
}

export type ExtensionMessage =
  | { type: 'START_AUDIT' }
  | { type: 'RUN_AXE' }
  | { type: 'HIGHLIGHT_NODE'; payload: { target: string[] } };

export type AuditResponse =
  | { type: 'AUDIT_DONE'; payload: AuditResults }
  | { type: 'AUDIT_ERROR'; payload: { message: string } };

export type HighlightResponse =
  | { type: 'HIGHLIGHT_DONE' }
  | { type: 'HIGHLIGHT_ERROR'; payload: { message: string } };
