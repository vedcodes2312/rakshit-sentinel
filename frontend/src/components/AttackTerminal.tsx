"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Terminal } from "lucide-react";

interface LogEntry {
  timestamp: string;
  type: "info" | "warning" | "error" | "success";
  message: string;
}

interface AttackTerminalProps {
  logs: LogEntry[];
}

const typeColors = {
  info: "text-neon-cyan",
  warning: "text-gold-soft",
  error: "text-sentinel-red",
  success: "text-sentinel-green",
};

const typeGlows = {
  info: "",
  warning: "text-glow-gold",
  error: "text-glow-red",
  success: "text-glow-green",
};

export default function AttackTerminal({ logs }: AttackTerminalProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.1 }}
      className="glass glow-border flex flex-col"
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-neon-cyan/10">
        <Terminal className="w-4 h-4 text-neon-cyan" />
        <h2 className="text-xs font-semibold tracking-widest text-neon-cyan uppercase flex-1">
          Attack Execution Terminal
        </h2>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-sentinel-green animate-pulse" />
          <span className="text-[10px] text-gray-500 font-mono">LIVE</span>
        </div>
      </div>

      {/* Terminal Body */}
      <div
        ref={scrollRef}
        className="flex-1 bg-black/40 p-4 overflow-y-auto terminal-scroll font-mono text-xs leading-relaxed min-h-[200px] max-h-[350px]"
      >
        {logs.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-600">
            <p className="font-mono text-xs">
              Awaiting scan initialization...
              <span className="typing-cursor" />
            </p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {logs.map((log, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -10, height: 0 }}
                animate={{ opacity: 1, x: 0, height: "auto" }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="flex gap-2 mb-1.5"
              >
                <span className="text-gray-600 shrink-0">[{log.timestamp}]</span>
                <span className="text-neon-cyan/60 shrink-0">sentinel@audit ~$</span>
                <span
                  className={`${typeColors[log.type]} ${
                    index === logs.length - 1 ? typeGlows[log.type] : ""
                  } break-all`}
                >
                  {log.message}
                  {index === logs.length - 1 && (
                    <span className="typing-cursor" />
                  )}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2 border-t border-neon-cyan/10 flex items-center justify-between">
        <span className="text-[10px] text-gray-600 font-mono">
          {logs.length} entries
        </span>
        <span className="text-[10px] text-gray-600 font-mono">
          RAKSHIT SENTINEL v1.0
        </span>
      </div>
    </motion.div>
  );
}
