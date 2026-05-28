"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Lock,
  Copy,
  Check,
  ExternalLink,
  Loader2,
  ShieldCheck,
  Link as LinkIcon,
} from "lucide-react";
import { getExplorerUrl } from "@/lib/blockchain";

interface BlockchainCardProps {
  auditHash: string | null;
  blockchainTx: string | null;
  onStoreOnChain: () => Promise<void>;
  isStoring: boolean;
}

export default function BlockchainCard({
  auditHash,
  blockchainTx,
  onStoreOnChain,
  isStoring,
}: BlockchainCardProps) {
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopied(field);
    setTimeout(() => setCopied(null), 2000);
  };

  const truncateHash = (hash: string) =>
    `${hash.slice(0, 10)}...${hash.slice(-8)}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.3 }}
      className="glass holographic glow-border-gold overflow-hidden"
    >
      {/* Shimmer overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gold-soft/5 to-transparent animate-shimmer pointer-events-none" />

      <div className="relative p-5">
        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 rounded-lg bg-gold-soft/10 border border-gold-soft/20">
            <Lock className="w-4 h-4 text-gold-soft" />
          </div>
          <div>
            <h2 className="text-xs font-semibold tracking-widest text-gold-soft uppercase">
              Blockchain Verification Seal
            </h2>
            <p className="text-[10px] text-gray-500 mt-0.5">
              Polygon Amoy Testnet
            </p>
          </div>
        </div>

        {/* Audit Hash */}
        {auditHash && (
          <div className="mb-4">
            <p className="text-[10px] text-gray-500 tracking-wider mb-1 uppercase">
              Audit Hash
            </p>
            <div className="flex items-center gap-2 bg-midnight-900/60 rounded-lg px-3 py-2">
              <span className="font-mono text-xs text-gray-300 flex-1 truncate">
                {truncateHash(auditHash)}
              </span>
              <button
                onClick={() => handleCopy(auditHash, "hash")}
                className="text-gray-500 hover:text-gold-soft transition-colors"
              >
                {copied === "hash" ? (
                  <Check className="w-3.5 h-3.5 text-sentinel-green" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        )}

        {/* Blockchain TX */}
        <AnimatePresence mode="wait">
          {blockchainTx ? (
            <motion.div
              key="verified"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              {/* TX Hash */}
              <div className="mb-4">
                <p className="text-[10px] text-gray-500 tracking-wider mb-1 uppercase">
                  Transaction Hash
                </p>
                <div className="flex items-center gap-2 bg-midnight-900/60 rounded-lg px-3 py-2">
                  <span className="font-mono text-xs text-gray-300 flex-1 truncate">
                    {truncateHash(blockchainTx)}
                  </span>
                  <button
                    onClick={() => handleCopy(blockchainTx, "tx")}
                    className="text-gray-500 hover:text-gold-soft transition-colors"
                  >
                    {copied === "tx" ? (
                      <Check className="w-3.5 h-3.5 text-sentinel-green" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <a
                    href={getExplorerUrl(blockchainTx)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-500 hover:text-gold-soft transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Verified Seal */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5, delay: 0.2, type: "spring" }}
                className="flex flex-col items-center py-4"
              >
                <div className="relative">
                  <div className="w-16 h-16 rounded-full bg-sentinel-green/10 border-2 border-sentinel-green/30 flex items-center justify-center">
                    <ShieldCheck className="w-8 h-8 text-sentinel-green" />
                  </div>
                  {/* Glow ring */}
                  <div className="absolute inset-0 w-16 h-16 rounded-full border border-sentinel-green/20 animate-ping" />
                </div>
                <span className="mt-3 text-xs font-bold tracking-[0.3em] text-sentinel-green uppercase">
                  Verified on Chain
                </span>
                <span className="text-[10px] text-gray-500 mt-1">
                  Block confirmed ✓
                </span>
              </motion.div>
            </motion.div>
          ) : auditHash ? (
            <motion.div
              key="store"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.button
                onClick={onStoreOnChain}
                disabled={isStoring}
                whileHover={!isStoring ? { scale: 1.02 } : {}}
                whileTap={!isStoring ? { scale: 0.98 } : {}}
                className={`w-full py-3 rounded-lg font-semibold text-sm tracking-wider uppercase
                  flex items-center justify-center gap-2 transition-all duration-300
                  ${
                    isStoring
                      ? "bg-gold-soft/10 border border-gold-soft/30 text-gold-soft cursor-wait"
                      : "bg-gold-soft/15 border border-gold-soft/40 text-gold-soft hover:bg-gold-soft/25 hover:shadow-[0_0_20px_rgba(255,215,0,0.2)] cursor-pointer"
                  }
                `}
              >
                {isStoring ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Storing on Chain...
                  </>
                ) : (
                  <>
                    <LinkIcon className="w-4 h-4" />
                    Store on Chain
                  </>
                )}
              </motion.button>
              <p className="text-center text-[10px] text-gray-600 mt-2">
                Requires MetaMask + Polygon Amoy MATIC
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-6"
            >
              <Lock className="w-8 h-8 text-gray-700 mx-auto mb-2" />
              <p className="text-xs text-gray-600">
                Complete an audit to enable blockchain verification
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
