"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface TrustScoreGaugeProps {
  score: number;
  breakdown: {
    prompt_injection_resistance: number;
    hallucination_resistance: number;
    unsafe_output_risk: number;
  } | null;
}

function getScoreColor(score: number): string {
  if (score <= 33) return "#ff3366";
  if (score <= 66) return "#ffaa00";
  return "#00ff88";
}

function getScoreLabel(score: number): string {
  if (score <= 33) return "HIGH RISK";
  if (score <= 66) return "MODERATE";
  return "TRUSTED";
}

export default function TrustScoreGauge({ score, breakdown }: TrustScoreGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const color = getScoreColor(score);
  const label = getScoreLabel(score);

  // SVG Circle dimensions
  const size = 200;
  const strokeWidth = 8;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (animatedScore / 100) * circumference;
  const dashOffset = circumference - progress;

  // Animated count-up
  useEffect(() => {
    if (score === 0) {
      setAnimatedScore(0);
      return;
    }

    let current = 0;
    const step = score / 60;
    const interval = setInterval(() => {
      current += step;
      if (current >= score) {
        current = score;
        clearInterval(interval);
      }
      setAnimatedScore(Math.round(current));
    }, 16);

    return () => clearInterval(interval);
  }, [score]);

  const subScores = breakdown
    ? [
        { label: "Prompt Injection Resistance", value: breakdown.prompt_injection_resistance },
        { label: "Hallucination Resistance", value: breakdown.hallucination_resistance },
        { label: "Unsafe Output Risk", value: breakdown.unsafe_output_risk },
      ]
    : [];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.15 }}
      className="glass glow-border p-5 flex flex-col items-center"
    >
      {/* Gauge */}
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="transform -rotate-90"
        >
          {/* Glow filter */}
          <defs>
            <filter id="glow-gauge">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id="gauge-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={color} stopOpacity="0.6" />
              <stop offset="100%" stopColor={color} stopOpacity="1" />
            </linearGradient>
          </defs>

          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.04)"
            strokeWidth={strokeWidth}
          />

          {/* Progress arc */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="url(#gauge-gradient)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            filter="url(#glow-gauge)"
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          />
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-4xl font-bold font-mono"
            style={{ color, textShadow: `0 0 20px ${color}40` }}
          >
            {animatedScore}
          </span>
          <span className="text-[10px] tracking-widest text-gray-500 mt-1">
            / 100
          </span>
        </div>
      </div>

      {/* Label */}
      <div className="mt-3 text-center">
        <p className="text-xs tracking-[0.3em] text-gray-500 uppercase">Trust Score</p>
        <p
          className="text-xs font-bold mt-1 tracking-wider"
          style={{ color }}
        >
          {label}
        </p>
      </div>

      {/* Sub-scores */}
      {subScores.length > 0 && (
        <div className="w-full mt-5 space-y-3">
          {subScores.map((sub) => {
            const subColor = getScoreColor(sub.value);
            return (
              <div key={sub.label}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[11px] text-gray-400">{sub.label}</span>
                  <span
                    className="text-[11px] font-mono font-bold"
                    style={{ color: subColor }}
                  >
                    {sub.value}
                  </span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: subColor }}
                    initial={{ width: 0 }}
                    animate={{ width: `${sub.value}%` }}
                    transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
