"use client";

import { ReactNode } from "react";
import { motion } from "framer-motion";

interface GlowBorderProps {
  children: ReactNode;
  color?: "cyan" | "gold" | "red";
  intensity?: "low" | "medium" | "high";
  className?: string;
}

const colorMap = {
  cyan: {
    low: "0 0 5px rgba(0,240,255,0.1), 0 0 15px rgba(0,240,255,0.05)",
    medium: "0 0 10px rgba(0,240,255,0.2), 0 0 30px rgba(0,240,255,0.1), inset 0 0 5px rgba(0,240,255,0.05)",
    high: "0 0 15px rgba(0,240,255,0.3), 0 0 45px rgba(0,240,255,0.15), inset 0 0 10px rgba(0,240,255,0.1)",
  },
  gold: {
    low: "0 0 5px rgba(255,215,0,0.1), 0 0 15px rgba(255,215,0,0.05)",
    medium: "0 0 10px rgba(255,215,0,0.2), 0 0 30px rgba(255,215,0,0.1), inset 0 0 5px rgba(255,215,0,0.05)",
    high: "0 0 15px rgba(255,215,0,0.3), 0 0 45px rgba(255,215,0,0.15), inset 0 0 10px rgba(255,215,0,0.1)",
  },
  red: {
    low: "0 0 5px rgba(255,51,102,0.1), 0 0 15px rgba(255,51,102,0.05)",
    medium: "0 0 10px rgba(255,51,102,0.2), 0 0 30px rgba(255,51,102,0.1), inset 0 0 5px rgba(255,51,102,0.05)",
    high: "0 0 15px rgba(255,51,102,0.3), 0 0 45px rgba(255,51,102,0.15), inset 0 0 10px rgba(255,51,102,0.1)",
  },
};

const borderColorMap = {
  cyan: "rgba(0,240,255,0.15)",
  gold: "rgba(255,215,0,0.15)",
  red: "rgba(255,51,102,0.15)",
};

export default function GlowBorder({
  children,
  color = "cyan",
  intensity = "medium",
  className = "",
}: GlowBorderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={`rounded-xl ${className}`}
      style={{
        boxShadow: colorMap[color][intensity],
        border: `1px solid ${borderColorMap[color]}`,
      }}
    >
      {children}
    </motion.div>
  );
}
