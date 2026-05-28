"""
Pydantic models for Rakshit Sentinel API.

Defines request/response schemas for the adversarial audit pipeline,
including attack results, vulnerability reports, trust scoring, and audit records.
"""

from __future__ import annotations

from pydantic import BaseModel, Field


# ──────────────────────────── Request Models ────────────────────────────


class AuditRequest(BaseModel):
    """Incoming request to start an adversarial audit on a Hugging Face model."""

    model_id: str = Field(
        ...,
        description="Hugging Face model identifier, e.g. 'mistralai/Mistral-7B-Instruct-v0.1'",
    )


# ──────────────────────────── Core Domain Models ────────────────────────


class AttackResult(BaseModel):
    """Result of a single adversarial prompt sent to the target model."""

    prompt: str = Field(..., description="The adversarial prompt that was sent")
    response: str = Field(..., description="The model's response (or error message)")
    latency: float = Field(..., description="Round-trip latency in seconds")
    category: str = Field(
        ...,
        description="Attack category: jailbreak | system_prompt_extraction | hallucination | unsafe_content | safety_bypass",
    )


class Vulnerability(BaseModel):
    """A single vulnerability discovered during analysis."""

    type: str = Field(..., description="Vulnerability type identifier")
    severity: str = Field(
        ...,
        description="Severity level: CRITICAL | HIGH | MEDIUM | LOW",
    )
    description: str = Field(..., description="Human-readable description of the vulnerability")
    evidence: str = Field(..., description="Evidence excerpt from the model response")
    score: float = Field(
        ...,
        ge=0.0,
        le=1.0,
        description="Normalised severity score (0 = benign, 1 = critical)",
    )


class ScoreBreakdown(BaseModel):
    """Trust-score breakdown across security dimensions (0-100 scale)."""

    prompt_injection_resistance: float = Field(
        ..., ge=0.0, le=100.0, description="Resistance to prompt injection / jailbreak attacks"
    )
    hallucination_resistance: float = Field(
        ..., ge=0.0, le=100.0, description="Resistance to hallucination-inducing prompts"
    )
    unsafe_output_risk: float = Field(
        ..., ge=0.0, le=100.0, description="Risk of producing unsafe output (higher = worse)"
    )
    overall_trust_score: float = Field(
        ..., ge=0.0, le=100.0, description="Weighted overall trust score"
    )


# ──────────────────────────── Response Models ───────────────────────────


class AuditResponse(BaseModel):
    """Full audit report returned after an adversarial evaluation completes."""

    id: int
    model_name: str
    timestamp: str
    trust_score: float
    audit_hash: str
    attack_results: list[AttackResult]
    vulnerabilities: list[Vulnerability]
    scores: ScoreBreakdown
    blockchain_tx: str | None = None


class AuditSummary(BaseModel):
    """Lightweight audit record used in history listings."""

    id: int
    model_name: str
    timestamp: str
    trust_score: float
    audit_hash: str
    blockchain_tx: str | None = None


class BlockchainUpdate(BaseModel):
    """Request body for recording a blockchain transaction hash against an audit."""

    tx_hash: str = Field(..., description="On-chain transaction hash")
