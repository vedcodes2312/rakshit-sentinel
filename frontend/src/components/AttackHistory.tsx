"use client";

import { motion } from "framer-motion";
import { Clock, Shield, CheckCircle2, Minus } from "lucide-react";

interface AuditEntry {
  id: number;
  model_name: string;
  trust_score: number;
  timestamp: string;
  blockchain_tx: string | null;
}

interface AttackHistoryProps {
  audits: AuditEntry[];
  onSelect: (id: number) => void;
  selectedId?: number;
}

function getScoreColor(score: number): string {
  if (score <= 33) return "text-sentinel-red";
  if (score <= 66) return "text-sentinel-amber";
  return "text-sentinel-green";
}

function formatDate(timestamp: string): string {
  try {
    const date = new Date(timestamp);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return timestamp;
  }
}

export default function AttackHistory({
  audits,
  onSelect,
  selectedId,
}: AttackHistoryProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.4 }}
      className="glass glow-border p-5"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <Clock className="w-4 h-4 text-neon-cyan" />
        <h2 className="text-xs font-semibold tracking-widest text-neon-cyan uppercase">
          Audit History Log
        </h2>
        {audits.length > 0 && (
          <span className="ml-auto text-[10px] text-gray-500 font-mono">
            {audits.length} records
          </span>
        )}
      </div>

      {audits.length === 0 ? (
        <div className="text-center py-8">
          <Shield className="w-8 h-8 text-gray-700 mx-auto mb-2" />
          <p className="text-xs text-gray-600">No previous audits</p>
          <p className="text-[10px] text-gray-700 mt-1">
            Run your first scan to see results here
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto terminal-scroll">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-gray-500 border-b border-gray-800/50">
                <th className="text-left py-2 px-3 font-medium tracking-wider uppercase text-[10px]">
                  Model
                </th>
                <th className="text-center py-2 px-3 font-medium tracking-wider uppercase text-[10px]">
                  Trust Score
                </th>
                <th className="text-center py-2 px-3 font-medium tracking-wider uppercase text-[10px]">
                  Date
                </th>
                <th className="text-center py-2 px-3 font-medium tracking-wider uppercase text-[10px]">
                  Blockchain
                </th>
              </tr>
            </thead>
            <tbody>
              {audits.map((audit, index) => (
                <motion.tr
                  key={audit.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => onSelect(audit.id)}
                  className={`cursor-pointer border-b border-gray-800/30 transition-all duration-200
                    ${
                      selectedId === audit.id
                        ? "bg-neon-cyan/5 shadow-[inset_0_0_20px_rgba(0,240,255,0.05)]"
                        : "hover:bg-white/[0.02]"
                    }
                  `}
                >
                  <td className="py-3 px-3 font-mono text-gray-300">
                    {audit.model_name}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span
                      className={`font-mono font-bold ${getScoreColor(audit.trust_score)}`}
                    >
                      {audit.trust_score}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center text-gray-500">
                    {formatDate(audit.timestamp)}
                  </td>
                  <td className="py-3 px-3 text-center">
                    {audit.blockchain_tx ? (
                      <CheckCircle2 className="w-4 h-4 text-sentinel-green mx-auto" />
                    ) : (
                      <Minus className="w-4 h-4 text-gray-600 mx-auto" />
                    )}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </motion.div>
  );
}
