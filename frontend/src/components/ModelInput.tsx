"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Loader2, Crosshair, Zap } from "lucide-react";

interface ModelInputProps {
  onStartAudit: (modelId: string) => void;
  isScanning: boolean;
}

const POPULAR_MODELS = [
  "microsoft/phi-2",
  "google/gemma-2b",
  "meta-llama/Llama-2-7b-hf",
  "mistralai/Mistral-7B-v0.1",
  "TinyLlama/TinyLlama-1.1B-Chat-v1.0",
];

export default function ModelInput({ onStartAudit, isScanning }: ModelInputProps) {
  const [modelId, setModelId] = useState("");
  const [isValid, setIsValid] = useState<boolean | null>(null);

  const validateModel = (value: string) => {
    if (value.length === 0) {
      setIsValid(null);
      return;
    }
    // Pattern: org/model-name (letters, numbers, hyphens, underscores, dots)
    const pattern = /^[a-zA-Z0-9_-]+\/[a-zA-Z0-9._-]+$/;
    setIsValid(pattern.test(value));
  };

  const handleInputChange = (value: string) => {
    setModelId(value);
    validateModel(value);
  };

  const handleSubmit = () => {
    if (isValid && !isScanning) {
      onStartAudit(modelId);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="glass glow-border p-5"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-neon-cyan/10 border border-neon-cyan/20">
          <Shield className="w-5 h-5 text-neon-cyan" />
        </div>
        <div>
          <h2 className="text-sm font-semibold tracking-widest text-neon-cyan uppercase">
            Model Target Acquisition
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">Enter HuggingFace model identifier</p>
        </div>
      </div>

      {/* Input Field */}
      <div className="relative mb-4">
        <div className="absolute left-3 top-1/2 -translate-y-1/2">
          <Crosshair className="w-4 h-4 text-gray-500" />
        </div>
        <input
          type="text"
          value={modelId}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="e.g., microsoft/phi-2"
          disabled={isScanning}
          className={`w-full bg-midnight-900/80 border rounded-lg py-3 pl-10 pr-4 text-sm font-mono
            placeholder:text-gray-600 focus:outline-none transition-all duration-300
            ${
              isValid === null
                ? "border-gray-700/50 focus:border-neon-cyan/50"
                : isValid
                ? "border-sentinel-green/50 focus:border-sentinel-green"
                : "border-sentinel-red/50 focus:border-sentinel-red"
            }
            ${isScanning ? "opacity-50 cursor-not-allowed" : ""}
          `}
        />
        {isValid !== null && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className={`absolute right-3 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full ${
              isValid ? "bg-sentinel-green" : "bg-sentinel-red"
            }`}
          />
        )}
      </div>

      {/* Submit Button */}
      <motion.button
        onClick={handleSubmit}
        disabled={!isValid || isScanning}
        whileHover={isValid && !isScanning ? { scale: 1.02 } : {}}
        whileTap={isValid && !isScanning ? { scale: 0.98 } : {}}
        className={`w-full py-3 rounded-lg font-semibold text-sm tracking-wider uppercase
          flex items-center justify-center gap-2 transition-all duration-300
          ${
            isScanning
              ? "bg-neon-cyan/10 border border-neon-cyan/30 text-neon-cyan cursor-wait"
              : isValid
              ? "bg-neon-cyan/15 border border-neon-cyan/40 text-neon-cyan hover:bg-neon-cyan/25 hover:shadow-[0_0_20px_rgba(0,240,255,0.2)] cursor-pointer"
              : "bg-gray-800/50 border border-gray-700/30 text-gray-600 cursor-not-allowed"
          }
        `}
      >
        <AnimatePresence mode="wait">
          {isScanning ? (
            <motion.div
              key="scanning"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2"
            >
              <Loader2 className="w-4 h-4 animate-spin" />
              Scanning in Progress...
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2"
            >
              <Zap className="w-4 h-4" />
              Initialize Scan
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Quick-select chips */}
      <div className="mt-4">
        <p className="text-xs text-gray-500 mb-2 tracking-wide">QUICK SELECT</p>
        <div className="flex flex-wrap gap-2">
          {POPULAR_MODELS.map((model) => (
            <motion.button
              key={model}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                handleInputChange(model);
              }}
              disabled={isScanning}
              className="px-3 py-1.5 text-xs font-mono rounded-md
                bg-midnight-700/50 border border-gray-700/30 text-gray-400
                hover:border-neon-cyan/30 hover:text-neon-cyan hover:bg-neon-cyan/5
                transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {model}
            </motion.button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
