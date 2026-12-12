import unittest
from audit import assess, cases, sql_audit

class AttributionTests(unittest.TestCase):
    def setUp(self):
        self.rows = cases()

    def test_separate_fee_excluded(self):
        self.assertEqual(assess(self.rows[0]), (750,750,1200,0,"Fully explained"))

    def test_partial_is_unattributed(self):
        self.assertEqual(assess(self.rows[1]), (1500,900,0,600,"Partly explained"))

    def test_skip_fx_subtraction(self):
        self.assertEqual(assess(self.rows[2]), (None,0,1800,None,"FX bridge needed"))

    def test_our_does_not_confirm_amount(self):
        self.assertEqual(assess(self.rows[3]), (200,0,1600,200,"Partly explained"))

    def test_conflict_suppresses_residual(self):
        self.assertEqual(assess(self.rows[4]), (300,550,0,None,"Conflicting evidence"))

    def test_python_sql_parity(self):
        self.assertEqual(sql_audit(self.rows),{r["id"]:assess(r) for r in self.rows})

if __name__ == "__main__":
    unittest.main()
