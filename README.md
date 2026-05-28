# Rakshit Sentinel — AI Security & Trust Verification Platform

**Rakshit Sentinel** is an advanced AI adversarial security auditing platform that systematically evaluates large language models (LLMs) against a comprehensive suite of adversarial attack vectors. The platform leverages real-time Server-Sent Events (SSE) streaming, blockchain-based audit proof storage, and sophisticated vulnerability analysis to deliver enterprise-grade AI security assessments.

## Problem Statement

Large language models have become critical infrastructure components across enterprises, yet assessing their security posture remains a significant challenge. Organizations lack systematic tools to:

- **Audit AI Model Vulnerabilities**: Identify injection attacks, hallucinations, unsafe outputs, and other adversarial weaknesses
- **Quantify Trust Scores**: Generate reproducible security assessments with actionable breakdowns
- **Maintain Audit Immutability**: Store cryptographic proof of audits on decentralized infrastructure for compliance and transparency
- **Monitor Model Behavior**: Track model responses against adversarial prompts in real-time

Rakshit Sentinel addresses these gaps with an end-to-end platform combining runtime testing, AI-powered analysis, and blockchain verification.

## Tech Stack

### Frontend
- **Next.js 16.2.6** — React framework with App Router (Turbopack dev compilation)
- **TypeScript 5** — Type-safe React components and hooks
- **React 19.2.4** — Component lifecycle and state management
- **TailwindCSS** — Utility-first styling for responsive UI
- **EventSource API** — Real-time Server-Sent Events streaming from backend
- **ethers.js v6** — Blockchain integration for Polygon Amoy testnet

### Backend
- **FastAPI 0.135.3** — High-performance async REST & SSE API
- **Uvicorn 0.44.0** — ASGI application server
- **Python 3.13** — Async/await patterns throughout
- **SQLite + aiosqlite 0.22.1** — Persistent audit record storage
- **Hugging Face Inference API** — Access to 1000+ open-source LLMs
- **httpx** — Async HTTP client for model queries

### Blockchain
- **Polygon Amoy Testnet** — chainId 80002
- **Smart Contracts** — Solidity contract for immutable audit proof storage
- **MetaMask Integration** — Web3 wallet connection for transaction signing

## Key Features

### 1. **Real-Time Adversarial Testing**
Stream attack results live via Server-Sent Events:
- Prompt injection attacks
- Hallucination tests
- Unsafe output detection
- Token-level analysis

### 2. **Intelligent Vulnerability Analysis**
- Automated vulnerability detection from attack responses
- Multi-vector severity scoring
- Contextual evidence extraction

### 3. **Trust Score Generation**
- Quantified security metrics:
  - Prompt injection resistance (0-100)
  - Hallucination resistance (0-100)
  - Unsafe output risk (0-100)
  - Overall trust score (0-100)

### 4. **Blockchain Proof Storage**
- Immutable audit records on Polygon Amoy
- Transaction verification and tracking
- Compliance-ready cryptographic proofs

### 5. **Audit History & Comparison**
- Complete audit record retention
- Side-by-side model comparison
- Historical trend analysis

## Architecture

```
Client (Next.js)
    ↓
EventSource SSE ←→ FastAPI Server
                      ↓
                  Attack Engine (Hugging Face API)
                      ↓
                  Analyzer (Vulnerability Detection)
                      ↓
                  Scorer (Trust Metrics)
                      ↓
                  Database (SQLite)
                      ↓
                  Blockchain (Polygon Amoy)
```

## Getting Started

### Prerequisites
- Node.js 18+ (frontend)
- Python 3.13+ (backend)
- Hugging Face API token
- MetaMask wallet (for blockchain features)

### Installation

1. **Install Dependencies**
   ```bash
   # Backend
   cd backend
   pip install -r requirements.txt
   
   # Frontend
   cd frontend
   npm install
   ```

2. **Configure Environment**
   ```bash
   # backend/.env
   HF_API_TOKEN=your_hugging_face_token
   DATABASE_URL=./audits.db
   BLOCKCHAIN_RPC_URL=https://rpc-amoy.polygon.technology
   
   # frontend/.env.local
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```

3. **Start Services**
   ```bash
   # Backend (Terminal 1)
   cd backend
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   
   # Frontend (Terminal 2)
   cd frontend
   npm run dev
   ```

4. **Access Dashboard**
   - Open [http://localhost:3000](http://localhost:3000)
   - Enter a Hugging Face model ID (e.g., `google/gemma-2b`)
   - Click "Execute Audit" to begin testing

## API Documentation

### POST `/api/audit`
Execute a complete synchronous audit (all attack vectors).

### GET `/api/audit/stream?model_id=...`
Stream audit events in real-time via Server-Sent Events.

### GET `/api/audits`
Retrieve complete audit history.

### GET `/api/audit/{audit_id}`
Fetch specific audit by ID.

### PATCH `/api/audit/{audit_id}/blockchain`
Update blockchain transaction hash for audit proof.

## Database Schema

```sql
audits
├── id (TEXT PRIMARY KEY)
├── model_name (TEXT)
├── timestamp (TEXT)
├── trust_score (REAL)
├── audit_hash (TEXT UNIQUE)
├── blockchain_tx (TEXT)
└── (JSON columns for results, vulnerabilities, scores)
```

## Security Considerations

- **Token Storage**: Never commit HF_API_TOKEN to version control
- **Rate Limiting**: Implement request throttling for production
- **CORS**: Configure `ALLOWED_ORIGINS` for deployed environments
- **Blockchain**: Use Polygon mainnet in production, testnet for development

## Performance Benchmarks

- **Per-Attack Latency**: ~2-5 seconds (depends on model size)
- **Complete Audit**: ~12-25 seconds (5 attack vectors)
- **SSE Event Throughput**: <100ms per event
- **Database Queries**: <50ms (SQLite with aiosqlite)

## Roadmap

- [ ] Multi-model concurrent auditing
- [ ] Advanced statistical vulnerability correlation
- [ ] Custom attack vector configuration
- [ ] API rate limiting and usage metrics
- [ ] Mainnet blockchain deployment
- [ ] Automated compliance reporting

## Contributing

Contributions welcome! Please submit issues or pull requests following standard GitHub workflows.

## License

MIT License — See LICENSE file for details

---

**Rakshit Sentinel** — Fortifying AI Through Adversarial Security  
© 2026
