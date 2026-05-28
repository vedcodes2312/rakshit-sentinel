"use client";

import { motion, AnimatePresence } from "framer-motion";

interface ScanningOverlayProps {
  isVisible: boolean;
  modelName: string;
  progress: {
    current: number;
    total: number;
  };
}

export default function ScanningOverlay({
  isVisible,
  modelName,
  progress,
}: ScanningOverlayProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-50 flex items-center justify-center"
        >
          {/* Background overlay */}
          <div className="absolute inset-0 bg-midnight-900/85 backdrop-blur-sm" />

          {/* Content */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="relative w-[320px] h-[320px] flex items-center justify-center"
          >
            {/* HUD corners */}
            <div className="hud-corner hud-corner-tl" />
            <div className="hud-corner hud-corner-tr" />
            <div className="hud-corner hud-corner-bl" />
            <div className="hud-corner hud-corner-br" />

            {/* Scan line */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <motion.div
                className="absolute left-0 right-0 h-[2px]"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(0,240,255,0.5) 20%, rgba(0,240,255,0.8) 50%, rgba(0,240,255,0.5) 80%, transparent 100%)",
                  boxShadow: "0 0 15px rgba(0,240,255,0.3)",
                }}
                animate={{
                  top: ["0%", "100%", "0%"],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            </div>

            {/* Center content */}
            <div className="text-center z-10">
              {/* Spinning ring */}
              <div className="relative w-20 h-20 mx-auto mb-6">
                <motion.div
                  className="absolute inset-0 rounded-full border-2 border-neon-cyan/30"
                  style={{ borderTopColor: "var(--neon-cyan)" }}
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                />
                <motion.div
                  className="absolute inset-2 rounded-full border border-neon-blue/20"
                  style={{ borderBottomColor: "var(--neon-blue)" }}
                  animate={{ rotate: -360 }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-neon-cyan text-lg font-mono font-bold">
                    {progress.current}/{progress.total}
                  </span>
                </div>
              </div>

              {/* Text */}
              <motion.p
                className="text-sm font-semibold tracking-[0.3em] text-neon-cyan uppercase mb-2 text-glow-cyan"
                animate={{ opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                Scanning Model...
              </motion.p>

              <p className="text-xs font-mono text-gray-400 break-all px-4">
                {modelName}
              </p>

              {/* Progress bar */}
              <div className="mt-4 mx-auto w-48 h-1 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-neon-cyan rounded-full"
                  style={{
                    boxShadow: "0 0 10px rgba(0,240,255,0.4)",
                  }}
                  animate={{
                    width: `${
                      progress.total > 0
                        ? (progress.current / progress.total) * 100
                        : 0
                    }%`,
                  }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                />
              </div>

              <p className="text-[10px] text-gray-600 mt-2 font-mono">
                Attack {progress.current} of {progress.total}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
