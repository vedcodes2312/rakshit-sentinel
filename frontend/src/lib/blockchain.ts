// ===== BLOCKCHAIN INTEGRATION FOR POLYGON AMOY =====

import { BrowserProvider, JsonRpcSigner, ethers } from "ethers";

// Polygon Amoy Testnet Configuration
export const POLYGON_AMOY_CONFIG = {
  chainId: 80002,
  chainIdHex: "0x13882",
  chainName: "Polygon Amoy Testnet",
  rpcUrls: ["https://rpc-amoy.polygon.technology"],
  blockExplorerUrls: ["https://amoy.polygonscan.com"],
  nativeCurrency: {
    name: "MATIC",
    symbol: "MATIC",
    decimals: 18,
  },
};

declare global {
  interface Window {
    ethereum?: {
      isMetaMask?: boolean;
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on: (event: string, callback: (...args: unknown[]) => void) => void;
      removeListener: (event: string, callback: (...args: unknown[]) => void) => void;
    };
  }
}

export async function connectWallet(): Promise<JsonRpcSigner> {
  if (!window.ethereum) {
    throw new Error(
      "MetaMask is not installed. Please install MetaMask to use blockchain features."
    );
  }

  const provider = new BrowserProvider(window.ethereum);

  // Request account access
  await window.ethereum.request({ method: "eth_requestAccounts" });

  // Check current chain
  const network = await provider.getNetwork();
  const currentChainId = Number(network.chainId);

  if (currentChainId !== POLYGON_AMOY_CONFIG.chainId) {
    try {
      // Try to switch to Amoy
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: POLYGON_AMOY_CONFIG.chainIdHex }],
      });
    } catch (switchError: unknown) {
      const err = switchError as { code?: number };
      // Chain not added — add it
      if (err.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: POLYGON_AMOY_CONFIG.chainIdHex,
              chainName: POLYGON_AMOY_CONFIG.chainName,
              rpcUrls: POLYGON_AMOY_CONFIG.rpcUrls,
              blockExplorerUrls: POLYGON_AMOY_CONFIG.blockExplorerUrls,
              nativeCurrency: POLYGON_AMOY_CONFIG.nativeCurrency,
            },
          ],
        });
      } else {
        throw switchError;
      }
    }
  }

  // Return signer from the (now correct) network
  const updatedProvider = new BrowserProvider(window.ethereum);
  return updatedProvider.getSigner();
}

export async function storeAuditProof(
  auditHash: string,
  modelName: string,
  trustScore: number
): Promise<string> {
  const signer = await connectWallet();

  // Encode audit data
  const encoder = new ethers.AbiCoder();
  const encodedData = encoder.encode(
    ["string", "string", "uint256", "uint256"],
    [auditHash, modelName, trustScore, Math.floor(Date.now() / 1000)]
  );

  // Send transaction with encoded audit proof as data
  const tx = await signer.sendTransaction({
    to: await signer.getAddress(), // self-referencing tx for data storage
    value: 0,
    data: encodedData,
  });

  // Wait for confirmation
  const receipt = await tx.wait();
  if (!receipt) {
    throw new Error("Transaction receipt is null");
  }

  return receipt.hash;
}

export function getExplorerUrl(txHash: string): string {
  return `${POLYGON_AMOY_CONFIG.blockExplorerUrls[0]}/tx/${txHash}`;
}
