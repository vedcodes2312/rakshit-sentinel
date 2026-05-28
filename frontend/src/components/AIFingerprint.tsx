"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Brain, Fingerprint } from "lucide-react";

interface AIFingerprintProps {
  modelName: string | null;
  timestamp: string | null;
  auditHash: string | null;
}

function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return Math.abs(hash);
}

function getHSLColor(seed: number, offset: number): string {
  const hue = (seed + offset * 137) % 360;
  return `hsl(${hue}, 70%, 60%)`;
}

export default function AIFingerprint({
  modelName,
  timestamp,
  auditHash,
}: AIFingerprintProps) {
  const colors = useMemo(() => {
    const seed = modelName ? hashCode(modelName) : 0;
    return [
      getHSLColor(seed, 0),
      getHSLColor(seed, 1),
      getHSLColor(seed, 2),
    ];
  }, [modelName]);

  const ringVariants = {
    initial: { rotate: 0, scale: 0.8, opacity: 0 },
    animate: (i: number) => ({
      rotate: 360,
      scale: 1,
      opacity: 1,
      transition: {
        rotate: {
          duration: 20 + i * 5,
          repeat: Infinity,
          ease: "linear" as const,
        },
        scale: { duration: 0.8, delay: i * 0.15 },
        opacity: { duration: 0.6, delay: i * 0.15 },
      },
    }),
  };

  const truncateHash = (hash: string) =>
    `${hash.slice(0, 8)}...${hash.slice(-6)}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.35 }}
      className="glass glow-border p-5"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <Fingerprint className="w-4 h-4 text-neon-cyan" />
        <h2 className="text-xs font-semibold tracking-widest text-neon-cyan uppercase">
          AI Model Fingerprint
        </h2>
      </div>

      {modelName ? (
        <div className="flex flex-col lg:flex-row items-center gap-6">
          {/* Animated rings */}
          <div className="relative w-[140px] h-[140px] shrink-0">
            <svg
              width={140}
              height={140}
              viewBox="0 0 140 140"
              className="absolute inset-0"
            >
              <defs>
                <filter id="fp-glow">
                  <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {[60, 50, 38].map((r, i) => (
                <motion.circle
                  key={i}
                  cx={70}
                  cy={70}
                  r={r}
                  fill="none"
                  stroke={colors[i]}
                  strokeWidth={1.5}
                  strokeDasharray={`${10 + i * 5} ${5 + i * 3}`}
                  filter="url(#fp-glow)"
                  opacity={0.6}
                  variants={ringVariants}
                  initial="initial"
                  animate="animate"
                  custom={i}
                  style={{ transformOrigin: "70px 70px" }}
                />
              ))}
            </svg>

            {/* Center icon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5, type: "spring" }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <div className="w-14 h-14 rounded-full bg-midnight-800/80 border border-neon-cyan/20 flex items-center justify-center">
                <Brain className="w-7 h-7 text-neon-cyan" />
              </div>
            </motion.div>
          </div>

          {/* Metadata */}
          <div className="flex-1 space-y-3 min-w-0">
            <div>
              <p className="text-[10px] text-gray-500 tracking-wider uppercase">
                Model Name
              </p>
              <p className="text-sm font-semibold text-white font-mono mt-0.5 break-all">
                {modelName}
              </p>
            </div>

            {timestamp && (
              <div>
                <p className="text-[10px] text-gray-500 tracking-wider uppercase">
                  Scan Timestamp
                </p>
                <p className="text-xs text-gray-400 font-mono mt-0.5">
                  {new Date(timestamp).toLocaleString()}
                </p>
              </div>
            )}

            {auditHash && (
              <div>
                <p className="text-[10px] text-gray-500 tracking-wider uppercase">
                  Fingerprint Hash
                </p>
                <p className="text-xs text-gray-400 font-mono mt-0.5">
                  {truncateHash(auditHash)}
                </p>
              </div>
            )}

            {/* Color legend */}
            <div className="flex items-center gap-3 pt-1">
              {colors.map((color, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  <span className="text-[10px] text-gray-600">
                    Ring {i + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-8">
          <Brain className="w-10 h-10 text-gray-700 mx-auto mb-2" />
          <p className="text-xs text-gray-600">
            Scan a model to generate fingerprint
          </p>
        </div>
      )}
    </motion.div>
  );
}
