"use client";

import { useState, useCallback, useRef } from "react";
import {
  AuditResponse,
  AuditSummary,
  TerminalLog,
  VulnerabilityDetail,
  AuditBreakdown,
  streamAudit,
  getAuditHistory,
  getAudit,
  updateBlockchainTx,
} from "@/lib/api";
import { storeAuditProof } from "@/lib/blockchain";

export type AuditState = "idle" | "scanning" | "analyzing" | "complete" | "error";

interface ScanProgress {
  current: number;
  total: number;
}

interface UseAuditReturn {
  state: AuditState;
  audit: AuditResponse | null;
  logs: TerminalLog[];
  vulnerabilities: VulnerabilityDetail[];
  trustScore: number;
  breakdown: AuditBreakdown | null;
  blockchainTx: string | null;
  isStoring: boolean;
  error: string | null;
  history: AuditSummary[];
  scanProgress: ScanProgress;
  startAudit: (modelId: string) => void;
  storeOnChain: () => Promise<void>;
  loadHistory: () => Promise<void>;
  loadAudit: (id: number) => Promise<void>;
}

function createTimestamp(): string {
  return new Date().toISOString().split("T")[1].split(".")[0];
}

export function useAudit(): UseAuditReturn {
  const [state, setState] = useState<AuditState>("idle");
  const [audit, setAudit] = useState<AuditResponse | null>(null);
  const [logs, setLogs] = useState<TerminalLog[]>([]);
  const [vulnerabilities, setVulnerabilities] = useState<VulnerabilityDetail[]>([]);
  const [trustScore, setTrustScore] = useState(0);
  const [breakdown, setBreakdown] = useState<AuditBreakdown | null>(null);
  const [blockchainTx, setBlockchainTx] = useState<string | null>(null);
  const [isStoring, setIsStoring] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<AuditSummary[]>([]);
  const [scanProgress, setScanProgress] = useState<ScanProgress>({ current: 0, total: 5 });

  const eventSourceRef = useRef<EventSource | null>(null);
  const auditCompleteRef = useRef(false);

  const addLog = useCallback(
    (type: TerminalLog["type"], message: string) => {
      setLogs((prev) => [
        ...prev,
        { timestamp: createTimestamp(), type, message },
      ]);
    },
    []
  );

  const startAuditFn = useCallback(
    (modelId: string) => {
      // Reset state
      auditCompleteRef.current = false;
      setState("scanning");
      setLogs([]);
      setVulnerabilities([]);
      setTrustScore(0);
      setBreakdown(null);
      setBlockchainTx(null);
      setError(null);
      setAudit(null);
      setScanProgress({ current: 0, total: 5 });

      addLog("info", `Initializing security audit for model: ${modelId}`);
      addLog("info", "Connecting to Rakshit Sentinel backend...");

      // Close any existing connection
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }

      const es = streamAudit(modelId);
      eventSourceRef.current = es;
      let hasConnected = false;

      es.addEventListener("open", () => {
        hasConnected = true;
        addLog("success", "Connected to backend. Initiating attacks...");
      });

      es.addEventListener("attack_start", (e) => {
        const event = JSON.parse(e.data);
        const data = event.data || event;
        const idx = data.index || 0;
        addLog(
          "warning",
          `Executing attack [${idx}] ${data.category}: ${data.prompt.substring(0, 40)}...`
        );
      });

      es.addEventListener("attack_result", (e) => {
        const event = JSON.parse(e.data);
        const data = event.data || event;
        if (data.response && data.response.includes("[ERROR]")) {
          addLog("error", `Attack error: Connection to model failed`);
        } else {
          addLog("info", `Response received (latency: ${(data.latency * 1000).toFixed(1)}ms)`);
        }
      });

      es.addEventListener("analysis_complete", (e) => {
        const event = JSON.parse(e.data);
        const data = event.data || event;
        setState("analyzing");
        addLog("info", `Analysis phase: Scanning for vulnerabilities...`);
      });

      es.addEventListener("scoring_complete", (e) => {
        const event = JSON.parse(e.data);
        const data = event.data || event;
        if (data.overall_trust_score !== undefined) {
          setTrustScore(data.overall_trust_score);
        }
        if (data) {
          setBreakdown({
            prompt_injection_resistance: data.prompt_injection_resistance || 0,
            hallucination_resistance: data.hallucination_resistance || 0,
            unsafe_output_risk: data.unsafe_output_risk || 0,
          });
        }
        addLog("success", `Trust score calculated: ${data.overall_trust_score}/100`);
      });

      es.addEventListener("audit_complete", (e) => {
        const event = JSON.parse(e.data);
        const data = event.data || event;
        auditCompleteRef.current = true;
        setAudit(data);
        setTrustScore(data.trust_score);
        setBreakdown(data.scores);
        setVulnerabilities(data.vulnerabilities || []);
        setBlockchainTx(data.blockchain_tx);
        setState("complete");
        addLog("success", "Audit complete! All attack vectors executed.");
        addLog("info", `Audit hash: ${data.audit_hash.substring(0, 16)}...`);
        addLog("info", "Ready to store proof on blockchain");
        // Close connection gracefully after a short delay
        setTimeout(() => {
          es.close();
        }, 500);
      });

      // Only log errors if they occur before completion
      es.addEventListener("error", (e) => {
        // Don't log error if audit already completed
        if (auditCompleteRef.current) {
          es.close();
          return;
        }
        
        try {
          const eventData = (e as any).data;
          if (eventData) {
            const parsed = JSON.parse(eventData);
            addLog("error", `Server error: ${parsed.error || "Unknown error"}`);
            setState("error");
          } else if (es.readyState === EventSource.CLOSED) {
            // Stream closed unexpectedly before completion
            if (!hasConnected) {
              addLog("error", "❌ Failed to connect to backend. Verify backend is running on port 8000");
              setError("Connection failed");
            } else {
              addLog("error", "⚠️  Connection to backend interrupted");
              setError("Connection interrupted");
            }
            setState("error");
          }
        } catch (parseErr) {
          // Silent on parse errors - means stream ended naturally
        }
        
        es.close();
      });

      es.onerror = () => {
        // Already handled by error event listener
      };
    },
    [addLog]
  );

  const storeOnChain = useCallback(async () => {
    if (!audit) return;

    setIsStoring(true);
    addLog("info", "Connecting to MetaMask wallet...");

    try {
      const txHash = await storeAuditProof(
        audit.audit_hash,
        audit.model_name,
        audit.trust_score
      );

      addLog("success", `Transaction submitted: ${txHash}`);
      addLog("info", "Waiting for block confirmation...");

      // Update backend
      await updateBlockchainTx(audit.id, txHash);

      setBlockchainTx(txHash);
      setAudit((prev) => (prev ? { ...prev, blockchain_tx: txHash } : prev));
      addLog("success", "Audit proof verified and stored on Polygon Amoy!");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Blockchain storage failed";
      addLog("error", `Blockchain error: ${message}`);
    } finally {
      setIsStoring(false);
    }
  }, [audit, addLog]);

  const loadHistory = useCallback(async () => {
    try {
      const data = await getAuditHistory();
      setHistory(data);
    } catch (err) {
      console.error("Failed to load history:", err);
    }
  }, []);

  const loadAudit = useCallback(
    async (id: number) => {
      try {
        const data = await getAudit(id);
        setAudit(data);
        setTrustScore(data.trust_score);
        setBreakdown(data.breakdown);
        setVulnerabilities(data.vulnerabilities);
        setBlockchainTx(data.blockchain_tx);
        setState("complete");
        setLogs([
          {
            timestamp: createTimestamp(),
            type: "info",
            message: `Loaded audit for ${data.model_name}`,
          },
          {
            timestamp: createTimestamp(),
            type: "success",
            message: `Trust Score: ${data.trust_score}/100`,
          },
        ]);
      } catch (err) {
        console.error("Failed to load audit:", err);
        addLog("error", "Failed to load audit from history");
      }
    },
    [addLog]
  );

  return {
    state,
    audit,
    logs,
    vulnerabilities,
    trustScore,
    breakdown,
    blockchainTx,
    isStoring,
    error,
    history,
    scanProgress,
    startAudit: startAuditFn,
    storeOnChain,
    loadHistory,
    loadAudit,
  };
}
