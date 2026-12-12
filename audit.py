"""Reproducible fee-attribution audit, using only synthetic evidence."""
import json
import sqlite3
from pathlib import Path

ROOT = Path(__file__).parent

def cases():
    return json.loads((ROOT / "cases.json").read_text())

def assess(case):
    gap = case["instructed"] - case["credit"] if case["currency"] == case["creditCurrency"] else None
    deductions = sum(f["amount"] for f in case["fees"] if f["kind"] == "deducted")
    billed = sum(f["amount"] for f in case["fees"] if f["kind"] == "separate")
    if gap is None:
        return gap, deductions, billed, None, "FX bridge needed"
    if gap < deductions:
        return gap, deductions, billed, None, "Conflicting evidence"
    return gap, deductions, billed, gap - deductions, "Fully explained" if gap == deductions else "Partly explained"

def sql_audit(fixtures):
    with sqlite3.connect(":memory:") as db:
        db.execute("PRAGMA foreign_keys = ON")
        db.executescript((ROOT / "audit.sql").read_text())
        for row in fixtures:
            db.execute("INSERT INTO cases VALUES (?,?,?,?,?)", [row[k] for k in ("id","currency","instructed","credit","creditCurrency")])
            db.executemany("INSERT INTO fees VALUES (?,?,?,?)",
                           [(row["id"], f["id"], f["amount"], f["kind"]) for f in row["fees"]])
        return {r[0]: r[1:] for r in db.execute("SELECT * FROM attribution ORDER BY id")}

if __name__ == "__main__":
    records = cases()
    results = sql_audit(records)
    for record in records:
        row = results[record["id"]]
        if row != assess(record):
            raise ValueError(f"Python/SQL mismatch: {record['id']}")
        print(record["id"], *row, sep=" | ")
