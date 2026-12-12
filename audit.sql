CREATE TABLE cases (id TEXT PRIMARY KEY, currency TEXT, instructed INTEGER, credit INTEGER, credit_currency TEXT);
CREATE TABLE fees (case_id TEXT NOT NULL REFERENCES cases(id), id TEXT NOT NULL, amount INTEGER NOT NULL CHECK(amount >= 0), kind TEXT NOT NULL CHECK(kind IN ('deducted','separate')), PRIMARY KEY(case_id,id));
CREATE VIEW attribution AS
WITH rollup AS (
 SELECT c.id, CASE WHEN c.currency=c.credit_currency THEN c.instructed-c.credit END AS gap,
 COALESCE(SUM(CASE WHEN f.kind='deducted' THEN f.amount END),0) AS deductions,
 COALESCE(SUM(CASE WHEN f.kind='separate' THEN f.amount END),0) AS billed
 FROM cases c LEFT JOIN fees f ON f.case_id=c.id GROUP BY c.id
)
SELECT *,CASE WHEN gap>=deductions THEN gap-deductions END AS residual,
CASE WHEN gap IS NULL THEN 'FX bridge needed' WHEN gap<deductions THEN 'Conflicting evidence'
WHEN gap>deductions THEN 'Partly explained' ELSE 'Fully explained' END AS verdict
FROM rollup;
