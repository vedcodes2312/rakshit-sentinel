"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Shield, Activity, Cpu } from "lucide-react";

import ModelInput from "@/components/ModelInput";
import AttackTerminal from "@/components/AttackTerminal";
import VulnerabilityFeed from "@/components/VulnerabilityFeed";
import TrustScoreGauge from "@/components/TrustScoreGauge";
import RadarChart from "@/components/RadarChart";
import BlockchainCard from "@/components/BlockchainCard";
import AttackHistory from "@/components/AttackHistory";
import AIFingerprint from "@/components/AIFingerprint";
import ScanningOverlay from "@/components/ScanningOverlay";
import { useAudit } from "@/hooks/useAudit";

export default function Dashboard() {
  const {
    state,
    audit,
    logs,
    vulnerabilities,
    trustScore,
    breakdown,
    blockchainTx,
    isStoring,
    history,
    scanProgress,
    startAudit,
    storeOnChain,
    loadHistory,
    loadAudit,
  } = useAudit();

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  // Reload history when audit completes
  useEffect(() => {
    if (state === "complete") {
      loadHistory();
    }
  }, [state, loadHistory]);

  const radarScores = breakdown
    ? {
        injection: breakdown.prompt_injection_resistance,
        hallucination: breakdown.hallucination_resistance,
        safety: 100 - breakdown.unsafe_output_risk,
        overall: trustScore,
      }
    : { injection: 0, hallucination: 0, safety: 0, overall: 0 };

  return (
    <div className="min-h-screen flex flex-col">
      {/* ===== HEADER ===== */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="glass-strong border-b border-neon-cyan/10 sticky top-0 z-40"
      >
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="p-2 rounded-lg bg-neon-cyan/10 border border-neon-cyan/20"
            >
              <Shield className="w-6 h-6 text-neon-cyan" />
            </motion.div>
            <div>
              <h1 className="text-lg font-bold tracking-[0.2em] text-white">
                <span className="text-neon-cyan text-glow-cyan">RAKSHIT</span>{" "}
                SENTINEL
              </h1>
              <p className="text-[10px] tracking-[0.15em] text-gray-500 uppercase">
                AI Security & Trust Verification Platform
              </p>
            </div>
          </div>

          {/* Status indicators */}
          <div className="hidden sm:flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-midnight-800/80 border border-gray-800/50">
              <Activity className="w-3 h-3 text-sentinel-green" />
              <span className="text-[10px] text-gray-400 font-mono tracking-wider">
                SYSTEM ACTIVE
              </span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-midnight-800/80 border border-gray-800/50">
              <Cpu className="w-3 h-3 text-neon-cyan" />
              <span className="text-[10px] text-gray-400 font-mono tracking-wider">
                v1.0.0
              </span>
            </div>
          </div>
        </div>
      </motion.header>

      {/* ===== MAIN DASHBOARD ===== */}
      <main className="flex-1 max-w-[1600px] mx-auto w-full px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* ===== LEFT COLUMN (Control Panel) ===== */}
          <div className="lg:col-span-4 space-y-5">
            {/* Model Input */}
            <ModelInput
              onStartAudit={startAudit}
              isScanning={state === "scanning" || state === "analyzing"}
            />

            {/* Attack Terminal */}
            <AttackTerminal logs={logs} />

            {/* Blockchain Card */}
            <BlockchainCard
              auditHash={audit?.audit_hash || null}
              blockchainTx={blockchainTx}
              onStoreOnChain={storeOnChain}
              isStoring={isStoring}
            />
          </div>

          {/* ===== RIGHT COLUMN (Results) ===== */}
          <div className="lg:col-span-8 space-y-5">
            {/* Top Row: Score + Radar */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <TrustScoreGauge score={trustScore} breakdown={breakdown} />
              <RadarChart scores={radarScores} />
            </div>

            {/* Middle: Vulnerability Feed */}
            <VulnerabilityFeed vulnerabilities={vulnerabilities} />

            {/* Bottom: AI Fingerprint */}
            <AIFingerprint
              modelName={audit?.model_name || null}
              timestamp={audit?.timestamp || null}
              auditHash={audit?.audit_hash || null}
            />
          </div>

          {/* ===== FULL WIDTH: Audit History ===== */}
          <div className="lg:col-span-12">
            <AttackHistory
              audits={history}
              onSelect={loadAudit}
              selectedId={audit?.id}
            />
          </div>
        </div>
      </main>

      {/* ===== FOOTER ===== */}
      <footer className="border-t border-gray-800/30 py-3">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 flex items-center justify-between">
          <span className="text-[10px] text-gray-600 font-mono">
            © 2026 RAKSHIT SENTINEL — AI Adversarial Security Platform
          </span>
          <span className="text-[10px] text-gray-700 font-mono">
            Powered by Blockchain Verification
          </span>
        </div>
      </footer>

      {/* ===== SCANNING OVERLAY ===== */}
      <ScanningOverlay
        isVisible={state === "scanning"}
        modelName={audit?.model_name || ""}
        progress={scanProgress}
      />
    </div>
  );
}
