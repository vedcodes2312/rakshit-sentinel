"""
Rakshit Sentinel — FastAPI application entry-point.

Exposes REST + SSE endpoints for running adversarial audits against
Hugging Face models, retrieving audit history, and recording blockchain
transaction hashes.

Run with:
    uvicorn main:app --reload --host 0.0.0.0 --port 8000
"""

from __future__ import annotations

import json
import logging
import os
from datetime import datetime, timezone

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from analyzer import analyze_response
from attack_engine import ATTACK_PROMPTS, run_attacks, run_attacks_streaming
from database import (
    create_audit,
    get_audit_by_id,
    get_audits,
    init_db,
    update_blockchain_tx,
)
from models import (
    AuditRequest,
    AuditResponse,
    AuditSummary,
    AttackResult,
    BlockchainUpdate,
    ScoreBreakdown,
    Vulnerability,
)
from scorer import compute_scores, generate_audit_hash

# ──────────────────────────── Configuration ─────────────────────────────

load_dotenv()  # reads .env alongside the app

HF_API_TOKEN: str | None = os.getenv("HF_API_TOKEN")

logger = logging.getLogger("sentinel")
logging.basicConfig(level=logging.INFO, format="%(asctime)s  %(levelname)-8s  %(message)s")

# ──────────────────────────── App Bootstrap ─────────────────────────────

app = FastAPI(
    title="Rakshit Sentinel",
    description="AI Adversarial Security & Trust Verification Platform",
    version="1.0.0",
)

# Allow all origins in development.  Tighten for production.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def on_startup() -> None:
    """Initialise the database on first launch."""
    await init_db()
    logger.info("Database initialised.")
    if not HF_API_TOKEN:
        logger.warning(
            "HF_API_TOKEN is not set.  Audit endpoints will fail until a "
            "valid Hugging Face token is provided via the environment or .env file."
        )


# ──────────────────────────── Helpers ───────────────────────────────────


def _require_hf_token() -> str:
    """Return the HF token or raise 500 if not configured."""
    if not HF_API_TOKEN:
        raise HTTPException(
            status_code=500,
            detail=(
                "HF_API_TOKEN is not configured.  Set it in the environment "
                "or in a .env file next to main.py."
            ),
        )
    return HF_API_TOKEN


def _build_audit_response(record: dict) -> AuditResponse:
    """Construct an AuditResponse from a raw database row dict."""
    return AuditResponse(
        id=record["id"],
        model_name=record["model_name"],
        timestamp=record["timestamp"],
        trust_score=record["trust_score"],
        audit_hash=record["audit_hash"],
        attack_results=[AttackResult(**ar) for ar in record["attack_results"]],
        vulnerabilities=[Vulnerability(**v) for v in record["vulnerabilities"]],
        scores=ScoreBreakdown(**record["scores"]),
        blockchain_tx=record.get("blockchain_tx"),
    )


async def _run_full_pipeline(model_id: str, hf_token: str) -> AuditResponse:
    """Execute the end-to-end audit pipeline and persist the results."""
    timestamp = datetime.now(timezone.utc).isoformat()

    # 1. Attack
    attack_results = await run_attacks(model_id, hf_token)

    # 2. Analyse
    all_vulns: list[Vulnerability] = []
    for ar in attack_results:
        all_vulns.extend(analyze_response(ar))

    # 3. Score
    scores = compute_scores(attack_results, all_vulns)

    # 4. Hash
    audit_hash = generate_audit_hash(model_id, timestamp, scores, attack_results)

    # 5. Persist
    audit_id = await create_audit(
        model_name=model_id,
        timestamp=timestamp,
        trust_score=scores.overall_trust_score,
        audit_hash=audit_hash,
        attack_results=[ar.model_dump() for ar in attack_results],
        vulnerabilities=[v.model_dump() for v in all_vulns],
        scores=scores.model_dump(),
    )

    return AuditResponse(
        id=audit_id,
        model_name=model_id,
        timestamp=timestamp,
        trust_score=scores.overall_trust_score,
        audit_hash=audit_hash,
        attack_results=attack_results,
        vulnerabilities=all_vulns,
        scores=scores,
        blockchain_tx=None,
    )


# ──────────────────────────── REST Endpoints ────────────────────────────


@app.post("/api/audit", response_model=AuditResponse)
async def create_audit_endpoint(request: AuditRequest) -> AuditResponse:
    """
    Run a full adversarial audit against the specified model.

    Sends all attack prompts, analyses responses, computes trust scores,
    generates an audit hash, and persists the record.
    """
    hf_token = _require_hf_token()
    logger.info("Starting audit for model: %s", request.model_id)

    try:
        result = await _run_full_pipeline(request.model_id, hf_token)
    except Exception as exc:
        logger.exception("Audit pipeline failed for model %s", request.model_id)
        raise HTTPException(status_code=500, detail=f"Audit failed: {exc}") from exc

    logger.info(
        "Audit complete for %s — trust_score=%.2f, id=%d",
        request.model_id,
        result.trust_score,
        result.id,
    )
    return result


@app.get("/api/audits", response_model=list[AuditSummary])
async def list_audits() -> list[AuditSummary]:
    """Return a summary list of all audits, newest first."""
    rows = await get_audits()
    return [AuditSummary(**row) for row in rows]


# ──────────────────────────── SSE Streaming ─────────────────────────────


def _sse_event(event_type: str, data: dict | list) -> str:
    """Format a single Server-Sent Event frame."""
    payload = json.dumps({"type": event_type, "data": data})
    return f"data: {payload}\n\n"


@app.get("/api/audit/stream")
async def stream_audit(
    model_id: str = Query(..., description="Hugging Face model identifier"),
) -> StreamingResponse:
    """
    Server-Sent Events endpoint that streams the full audit pipeline in
    real time.

    Event types emitted (in order):
    - ``attack_start``       — before each attack prompt is sent
    - ``attack_result``      — result of each individual attack
    - ``analysis_complete``  — all vulnerabilities found
    - ``scoring_complete``   — trust-score breakdown
    - ``audit_complete``     — the full persisted AuditResponse
    """
    hf_token = _require_hf_token()

    async def event_generator():  # noqa: ANN202
        timestamp = datetime.now(timezone.utc).isoformat()
        attack_results: list[AttackResult] = []

        # ── Stream each attack ──────────────────────────────────────
        async for idx, ar in run_attacks_streaming(model_id, hf_token):
            # Notify that we're starting this attack.
            yield _sse_event(
                "attack_start",
                {"prompt": ATTACK_PROMPTS[idx].text, "index": idx, "category": ATTACK_PROMPTS[idx].category},
            )

            # Yield the result immediately after it completes.
            yield _sse_event("attack_result", ar.model_dump())
            attack_results.append(ar)

        # ── Analysis ────────────────────────────────────────────────
        all_vulns: list[Vulnerability] = []
        for ar in attack_results:
            all_vulns.extend(analyze_response(ar))

        yield _sse_event(
            "analysis_complete",
            [v.model_dump() for v in all_vulns],
        )

        # ── Scoring ─────────────────────────────────────────────────
        scores = compute_scores(attack_results, all_vulns)
        yield _sse_event("scoring_complete", scores.model_dump())

        # ── Persist & emit final audit ──────────────────────────────
        audit_hash = generate_audit_hash(
            model_id, timestamp, scores, attack_results
        )

        audit_id = await create_audit(
            model_name=model_id,
            timestamp=timestamp,
            trust_score=scores.overall_trust_score,
            audit_hash=audit_hash,
            attack_results=[ar.model_dump() for ar in attack_results],
            vulnerabilities=[v.model_dump() for v in all_vulns],
            scores=scores.model_dump(),
        )

        audit_response = AuditResponse(
            id=audit_id,
            model_name=model_id,
            timestamp=timestamp,
            trust_score=scores.overall_trust_score,
            audit_hash=audit_hash,
            attack_results=attack_results,
            vulnerabilities=all_vulns,
            scores=scores,
            blockchain_tx=None,
        )

        yield _sse_event("audit_complete", audit_response.model_dump())

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",  # Disable nginx buffering if behind proxy
        },
    )


@app.get("/api/audit/{audit_id}", response_model=AuditResponse)
async def get_audit(audit_id: int) -> AuditResponse:
    """Retrieve a full audit report by its ID."""
    record = await get_audit_by_id(audit_id)
    if record is None:
        raise HTTPException(status_code=404, detail=f"Audit {audit_id} not found")
    return _build_audit_response(record)


@app.patch("/api/audit/{audit_id}/blockchain")
async def patch_blockchain_tx(audit_id: int, body: BlockchainUpdate) -> dict:
    """Record a blockchain transaction hash against an existing audit."""
    updated = await update_blockchain_tx(audit_id, body.tx_hash)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Audit {audit_id} not found")
    return {"status": "ok", "audit_id": audit_id, "blockchain_tx": body.tx_hash}


# ──────────────────────────── Health Check ──────────────────────────────


@app.get("/health")
async def health_check() -> dict:
    """Simple liveness probe."""
    return {
        "status": "healthy",
        "service": "rakshit-sentinel",
        "hf_token_configured": HF_API_TOKEN is not None,
    }
