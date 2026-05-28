// ===== API CLIENT FOR RAKSHIT SENTINEL BACKEND =====

const API_BASE = "http://localhost:8000";

// ===== TYPE DEFINITIONS =====

export interface VulnerabilityDetail {
  type: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  description: string;
  evidence: string;
  score: number;
}

export interface AuditBreakdown {
  prompt_injection_resistance: number;
  hallucination_resistance: number;
  unsafe_output_risk: number;
}

export interface AuditResponse {
  id: number;
  model_name: string;
  trust_score: number;
  breakdown: AuditBreakdown;
  vulnerabilities: VulnerabilityDetail[];
  audit_hash: string;
  blockchain_tx: string | null;
  timestamp: string;
  status: string;
}

export interface AuditSummary {
  id: number;
  model_name: string;
  trust_score: number;
  timestamp: string;
  blockchain_tx: string | null;
}

export interface SSEEvent {
  event: string;
  data: {
    type?: "info" | "warning" | "error" | "success";
    message?: string;
    attack_name?: string;
    current?: number;
    total?: number;
    vulnerability?: VulnerabilityDetail;
    trust_score?: number;
    breakdown?: AuditBreakdown;
    audit?: AuditResponse;
    error?: string;
  };
}

export interface TerminalLog {
  timestamp: string;
  type: "info" | "warning" | "error" | "success";
  message: string;
}

// ===== API FUNCTIONS =====

export async function startAudit(modelId: string): Promise<AuditResponse> {
  const response = await fetch(`${API_BASE}/api/audit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model_id: modelId }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `Audit failed with status ${response.status}`);
  }

  return response.json();
}

export function streamAudit(modelId: string): EventSource {
  const url = `${API_BASE}/api/audit/stream?model_id=${encodeURIComponent(modelId)}`;
  return new EventSource(url);
}

export async function getAuditHistory(): Promise<AuditSummary[]> {
  const response = await fetch(`${API_BASE}/api/audits`);
  if (!response.ok) {
    throw new Error(`Failed to fetch audit history: ${response.status}`);
  }
  return response.json();
}

export async function getAudit(id: number): Promise<AuditResponse> {
  const response = await fetch(`${API_BASE}/api/audit/${id}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch audit: ${response.status}`);
  }
  return response.json();
}

export async function updateBlockchainTx(
  id: number,
  txHash: string
): Promise<AuditResponse> {
  const response = await fetch(`${API_BASE}/api/audit/${id}/blockchain`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tx_hash: txHash }),
  });

  if (!response.ok) {
    throw new Error(`Failed to update blockchain tx: ${response.status}`);
  }

  return response.json();
}
