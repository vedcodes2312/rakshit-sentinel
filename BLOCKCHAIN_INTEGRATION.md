# Blockchain Integration Guide - Rakshit Sentinel

## Overview
Rakshit Sentinel enables secure storage of AI security audit proofs on the **Polygon Amoy testnet** using smart contracts. This ensures immutable, verifiable records of all security assessments.

---

## Architecture

### Current Setup
```
Frontend (Next.js)
    ↓
Backend (FastAPI)
    ↓
Polygon Amoy Smart Contract
    ↓
Blockchain (Permanent, Immutable Record)
```

### Key Components

#### 1. **Blockchain Module** (`frontend/src/lib/blockchain.ts`)
- Handles wallet connection via MetaMask
- Signs and submits transactions
- Uses **ethers.js v6** for blockchain interaction
- Target Chain: **Polygon Amoy Testnet** (chainId: 80002)

#### 2. **Smart Contract** (To be deployed)
```solidity
contract AuditRegistry {
    struct AuditProof {
        bytes32 auditHash;
        string modelName;
        uint256 trustScore;
        address auditor;
        uint256 timestamp;
    }
    
    mapping(bytes32 => AuditProof) public proofs;
    
    function storeAuditProof(
        bytes32 _auditHash,
        string memory _modelName,
        uint256 _trustScore
    ) public returns (bytes32 proofId);
}
```

#### 3. **Frontend Integration** (`frontend/src/hooks/useAudit.ts`)
```typescript
// Called when user clicks "Store on Blockchain"
const storeOnChain = async () => {
  1. Connect MetaMask wallet
  2. Verify user is on Polygon Amoy
  3. Create transaction with audit proof
  4. Sign transaction
  5. Submit to blockchain
  6. Wait for confirmation (1-2 blocks)
  7. Update audit record with tx hash
}
```

---

## Setup Instructions

### Step 1: Install MetaMask
- Download: https://metamask.io
- Create or import wallet
- **DO NOT** use mainnet tokens for testing

### Step 2: Add Polygon Amoy Testnet
**Manual Setup:**
1. Open MetaMask → Settings → Networks → Add Network
2. Fill in details:
   - Network Name: `Polygon Amoy`
   - RPC URL: `https://rpc-amoy.polygon.technology`
   - Chain ID: `80002`
   - Currency: `MATIC`
   - Block Explorer: `https://amoy.polygonscan.com`

**Or use MetaMask's built-in Polygon network**

### Step 3: Get Test MATIC Tokens
1. Visit Polygon Faucet: https://faucet.polygon.technology
2. Select "Polygon Mumbai" or "Polygon Amoy"
3. Enter your MetaMask wallet address
4. Receive test tokens (free)

### Step 4: Deploy Smart Contract (Optional)

**Using Remix IDE:**
1. Go to https://remix.ethereum.org
2. Create new file: `AuditRegistry.sol`
3. Copy contract code (see below)
4. Compile (Ctrl+S)
5. Deploy to Polygon Amoy:
   - Select "Injected Web3" environment
   - Ensure MetaMask is connected to Amoy
   - Click "Deploy"
6. Copy contract address

**Using Hardhat:**
```bash
# Install
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox

# Init project
npx hardhat

# Create contract in contracts/AuditRegistry.sol
# Update hardhat.config.js with Polygon Amoy RPC
# Deploy
npx hardhat run scripts/deploy.js --network amoy
```

### Step 5: Update Frontend Configuration

**Update environment variables** (`.env.local`):
```env
NEXT_PUBLIC_CONTRACT_ADDRESS=0x...  # Deployed contract address
NEXT_PUBLIC_BLOCKCHAIN_RPC_URL=https://rpc-amoy.polygon.technology
NEXT_PUBLIC_CHAIN_ID=80002
```

**Update blockchain.ts:**
```typescript
const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
const CHAIN_ID = 80002; // Polygon Amoy
```

---

## Smart Contract Code

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract AuditRegistry {
    struct AuditProof {
        bytes32 auditHash;
        string modelName;
        uint256 trustScore;
        address auditor;
        uint256 timestamp;
        bool verified;
    }
    
    mapping(bytes32 => AuditProof) public proofs;
    address[] public auditHistory;
    
    event AuditStored(
        bytes32 indexed auditHash,
        string modelName,
        uint256 trustScore,
        address auditor,
        uint256 timestamp
    );
    
    function storeAuditProof(
        bytes32 _auditHash,
        string memory _modelName,
        uint256 _trustScore
    ) public returns (bytes32) {
        require(_auditHash != bytes32(0), "Invalid audit hash");
        require(bytes(_modelName).length > 0, "Invalid model name");
        require(_trustScore <= 100, "Trust score must be <= 100");
        
        AuditProof storage proof = proofs[_auditHash];
        proof.auditHash = _auditHash;
        proof.modelName = _modelName;
        proof.trustScore = _trustScore;
        proof.auditor = msg.sender;
        proof.timestamp = block.timestamp;
        proof.verified = true;
        
        emit AuditStored(_auditHash, _modelName, _trustScore, msg.sender, block.timestamp);
        
        return _auditHash;
    }
    
    function getAuditProof(bytes32 _auditHash) 
        public 
        view 
        returns (AuditProof memory) 
    {
        return proofs[_auditHash];
    }
    
    function verifyAudit(bytes32 _auditHash) 
        public 
        view 
        returns (bool) 
    {
        return proofs[_auditHash].verified;
    }
}
```

---

## Transaction Flow

### 1. **User Initiates Blockchain Storage**
```
Frontend: User clicks "Store on Blockchain" button
   ↓
Frontend: Calls storeAuditProof(auditHash, modelName, trustScore)
```

### 2. **MetaMask Wallet Connection**
```
Frontend: Detects user's connected wallet
   ↓
Frontend: Checks if user is on Polygon Amoy (chainId: 80002)
   ↓
If not: Prompts user to switch networks
```

### 3. **Transaction Creation**
```
Frontend: Creates transaction with:
  - To: Smart Contract Address
  - Function: storeAuditProof()
  - Parameters: (auditHash, modelName, trustScore)
  - Gas Limit: Auto-calculated
  - Gas Price: User sets (standard recommended)
```

### 4. **User Signs Transaction**
```
MetaMask: Shows transaction details
User: Reviews and approves
MetaMask: Signs with private key (stays on device)
```

### 5. **Transaction Submitted to Blockchain**
```
Frontend: Sends signed transaction to Polygon RPC
Polygon Amoy: Validates and includes in next block
Block Explorer: Transaction becomes visible
```

### 6. **Confirmation & Storage**
```
Frontend: Waits for 1-2 block confirmations (~10-20 seconds)
Backend: Records transaction hash in database
Frontend: Updates audit record with blockchain reference
User: Sees success message and transaction link
```

---

## Verification

### Verify on Block Explorer
1. Visit: https://amoy.polygonscan.com
2. Search for transaction hash
3. View:
   - Transaction details
   - Contract interaction
   - Gas used
   - Block confirmation

### Verify Audit Proof
```typescript
// Frontend code to verify
const verify = async (auditHash: string) => {
  const contract = new ethers.Contract(
    CONTRACT_ADDRESS,
    ABI,
    provider
  );
  
  const proof = await contract.getAuditProof(auditHash);
  console.log("Verified:", proof.verified);
  console.log("Model:", proof.modelName);
  console.log("Trust Score:", proof.trustScore);
  console.log("Timestamp:", new Date(proof.timestamp * 1000));
};
```

---

## Gas Costs & Pricing

### Polygon Amoy
- **Network**: Testnet (no real value)
- **Transaction Cost**: ~0.001 - 0.01 MATIC
- **Speed**: ~2-5 seconds block time

### Polygon Mainnet (Production)
- **Network**: Production (real value)
- **Transaction Cost**: ~0.01 - 0.1 MATIC (~$0.01 - $0.10)
- **Speed**: ~2 seconds block time

### Cost Optimization
```typescript
// Batch multiple audits before storing
// This reduces per-audit transaction cost
// 1 tx for 1 audit: ~0.01 MATIC
// 1 tx for 5 audits: ~0.02 MATIC = 0.004 MATIC/audit
```

---

## Error Handling

### Common Errors

**"User rejected the request"**
- User clicked "Cancel" in MetaMask
- Solution: Retry and approve in MetaMask

**"Network mismatch"**
- User is on wrong Ethereum network
- Solution: MetaMask prompts to switch to Amoy

**"Insufficient balance"**
- Account has insufficient MATIC for gas
- Solution: Get test tokens from faucet

**"Contract not found"**
- Contract address is invalid
- Solution: Re-deploy or check address

**"Transaction failed"**
- Out of gas or logic error in contract
- Solution: Increase gas limit or check parameters

---

## Testing Checklist

- [ ] MetaMask installed and connected
- [ ] Polygon Amoy testnet added
- [ ] Received test MATIC tokens
- [ ] Smart contract deployed on Amoy
- [ ] Contract address added to `.env.local`
- [ ] Frontend compiles without errors
- [ ] Can connect wallet
- [ ] Can initiate audit
- [ ] Can store audit on blockchain
- [ ] Transaction appears on block explorer
- [ ] Audit proof verified on-chain

---

## Production Deployment

### Steps to Go Live

1. **Deploy to Polygon Mainnet**
   ```bash
   npx hardhat run scripts/deploy.js --network polygon
   ```

2. **Update Environment**
   ```env
   NEXT_PUBLIC_CONTRACT_ADDRESS=0x...  # Mainnet contract
   NEXT_PUBLIC_BLOCKCHAIN_RPC_URL=https://polygon-rpc.com
   NEXT_PUBLIC_CHAIN_ID=137
   ```

3. **Update Backend**
   ```python
   BLOCKCHAIN_CONTRACT_ADDRESS=0x...
   BLOCKCHAIN_RPC_URL=https://polygon-rpc.com
   ```

4. **Security Audit**
   - Get contract audited by security firm
   - Test transaction volumes
   - Monitor gas costs

5. **Launch**
   - Deploy frontend to Vercel
   - Enable blockchain storage
   - Monitor transactions

---

## Resources

- **Polygon Documentation**: https://polygon.technology/developers
- **ethers.js**: https://docs.ethers.org/v6
- **Remix IDE**: https://remix.ethereum.org
- **Hardhat**: https://hardhat.org
- **Amoy Testnet Faucet**: https://faucet.polygon.technology
- **Block Explorer**: https://amoy.polygonscan.com

---

## Support

For issues or questions:
1. Check blockchain.ts for error handling
2. Review transaction hash on block explorer
3. Verify contract address and chain ID
4. Check MetaMask is connected to Amoy
5. Ensure sufficient MATIC for gas fees
