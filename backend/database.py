"""
Async SQLite database layer for Rakshit Sentinel.

Uses aiosqlite for non-blocking database operations.  Stores audit records
including attack results, vulnerability reports, trust scores, and optional
blockchain transaction hashes.
"""

from __future__ import annotations

import json
import os
from typing import Any

import aiosqlite

# Database file lives alongside the application code.
DB_PATH: str = os.path.join(os.path.dirname(os.path.abspath(__file__)), "sentinel.db")


# ──────────────────────────── Schema Bootstrap ──────────────────────────

_CREATE_AUDITS_TABLE = """
CREATE TABLE IF NOT EXISTS audits (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    model_name      TEXT    NOT NULL,
    timestamp       TEXT    NOT NULL,
    trust_score     REAL,
    audit_hash      TEXT,
    attack_results  TEXT,   -- JSON-encoded list[AttackResult]
    vulnerabilities TEXT,   -- JSON-encoded list[Vulnerability]
    scores          TEXT,   -- JSON-encoded ScoreBreakdown
    blockchain_tx   TEXT    -- nullable, on-chain tx hash
);
"""


async def init_db() -> None:
    """Create the ``audits`` table if it does not already exist."""
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute(_CREATE_AUDITS_TABLE)
        await db.commit()


# ──────────────────────────── CRUD Operations ───────────────────────────


async def create_audit(
    model_name: str,
    timestamp: str,
    trust_score: float,
    audit_hash: str,
    attack_results: list[dict[str, Any]],
    vulnerabilities: list[dict[str, Any]],
    scores: dict[str, Any],
) -> int:
    """Insert a new audit record and return its auto-generated ``id``."""
    async with aiosqlite.connect(DB_PATH) as db:
        cursor = await db.execute(
            """
            INSERT INTO audits
                (model_name, timestamp, trust_score, audit_hash,
                 attack_results, vulnerabilities, scores)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                model_name,
                timestamp,
                trust_score,
                audit_hash,
                json.dumps(attack_results),
                json.dumps(vulnerabilities),
                json.dumps(scores),
            ),
        )
        await db.commit()
        assert cursor.lastrowid is not None
        return cursor.lastrowid


async def get_audits() -> list[dict[str, Any]]:
    """Return summary records for every audit, newest first."""
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        cursor = await db.execute(
            """
            SELECT id, model_name, timestamp, trust_score, audit_hash, blockchain_tx
            FROM audits
            ORDER BY id DESC
            """
        )
        rows = await cursor.fetchall()
        return [dict(row) for row in rows]


async def get_audit_by_id(audit_id: int) -> dict[str, Any] | None:
    """Fetch a single audit by *audit_id*, inflating JSON columns."""
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        cursor = await db.execute("SELECT * FROM audits WHERE id = ?", (audit_id,))
        row = await cursor.fetchone()
        if row is None:
            return None

        record = dict(row)
        # Deserialise JSON text columns back into Python objects.
        for key in ("attack_results", "vulnerabilities", "scores"):
            raw = record.get(key)
            if raw is not None:
                record[key] = json.loads(raw)
        return record


async def update_blockchain_tx(audit_id: int, tx_hash: str) -> bool:
    """
    Set the ``blockchain_tx`` field on an existing audit.

    Returns ``True`` if the row was found and updated, ``False`` otherwise.
    """
    async with aiosqlite.connect(DB_PATH) as db:
        cursor = await db.execute(
            "UPDATE audits SET blockchain_tx = ? WHERE id = ?",
            (tx_hash, audit_id),
        )
        await db.commit()
        return cursor.rowcount > 0
