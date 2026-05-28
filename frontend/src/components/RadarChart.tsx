"use client";

import { motion } from "framer-motion";

interface RadarChartProps {
  scores: {
    injection: number;
    hallucination: number;
    safety: number;
    overall: number;
  };
}

const AXES = [
  { key: "injection" as const, label: "Injection\nResistance", angle: -90 },
  { key: "hallucination" as const, label: "Hallucination\nResistance", angle: 0 },
  { key: "safety" as const, label: "Safety\nScore", angle: 90 },
  { key: "overall" as const, label: "Overall\nScore", angle: 180 },
];

const SIZE = 400;
const CENTER = SIZE / 2;
const MAX_RADIUS = 120;
const GRID_LEVELS = [20, 40, 60, 80, 100];

function polarToCartesian(angle: number, radius: number): [number, number] {
  const rad = (angle * Math.PI) / 180;
  return [CENTER + radius * Math.cos(rad), CENTER + radius * Math.sin(rad)];
}

function getPolygonPoints(values: number[]): string {
  return AXES.map((axis, i) => {
    const radius = (values[i] / 100) * MAX_RADIUS;
    const [x, y] = polarToCartesian(axis.angle, radius);
    return `${x},${y}`;
  }).join(" ");
}

export default function RadarChart({ scores }: RadarChartProps) {
  const values = AXES.map((axis) => scores[axis.key]);
  const dataPoints = getPolygonPoints(values);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="glass glow-border p-5 flex flex-col items-center"
    >
      <h2 className="text-xs font-semibold tracking-widest text-neon-cyan uppercase mb-4">
        Security Radar
      </h2>

      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
        <defs>
          <filter id="radar-glow">
            <feGaussianBlur stdDeviation="4" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="radar-fill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#0080ff" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {/* Grid lines (diamond/square shapes for 4 axes) */}
        {GRID_LEVELS.map((level) => {
          const radius = (level / 100) * MAX_RADIUS;
          const points = AXES.map((axis) => {
            const [x, y] = polarToCartesian(axis.angle, radius);
            return `${x},${y}`;
          }).join(" ");
          return (
            <polygon
              key={level}
              points={points}
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth={level === 100 ? 1.5 : 0.5}
            />
          );
        })}

        {/* Axis lines */}
        {AXES.map((axis) => {
          const [x, y] = polarToCartesian(axis.angle, MAX_RADIUS);
          return (
            <line
              key={axis.key}
              x1={CENTER}
              y1={CENTER}
              x2={x}
              y2={y}
              stroke="rgba(255,255,255,0.08)"
              strokeWidth={0.5}
            />
          );
        })}

        {/* Data polygon */}
        <motion.polygon
          points={getPolygonPoints([0, 0, 0, 0])}
          animate={{ points: dataPoints }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          fill="url(#radar-fill)"
          stroke="#00f0ff"
          strokeWidth={2}
          filter="url(#radar-glow)"
          strokeLinejoin="round"
        />

        {/* Data points */}
        {AXES.map((axis, i) => {
          const radius = (values[i] / 100) * MAX_RADIUS;
          const [x, y] = polarToCartesian(axis.angle, radius);
          return (
            <motion.circle
              key={axis.key}
              r={4}
              fill="#00f0ff"
              filter="url(#radar-glow)"
              initial={{ cx: CENTER, cy: CENTER }}
              animate={{ cx: x, cy: y }}
              transition={{ duration: 1.2, ease: "easeOut" }}
            />
          );
        })}

        {/* Axis labels */}
        {AXES.map((axis) => {
          const labelRadius = MAX_RADIUS + 45;
          const [x, y] = polarToCartesian(axis.angle, labelRadius);
          const lines = axis.label.split("\n");
          return (
            <text
              key={`label-${axis.key}`}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-gray-300 font-medium"
              fontSize={12}
              fontFamily="'Inter', sans-serif"
              fontWeight={600}
            >
              {lines.map((line, li) => (
                <tspan key={li} x={x} dy={li === 0 ? -6 : 15}>
                  {line}
                </tspan>
              ))}
            </text>
          );
        })}

        {/* Center dot */}
        <circle cx={CENTER} cy={CENTER} r={2} fill="rgba(0,240,255,0.3)" />
      </svg>
    </motion.div>
  );
}
