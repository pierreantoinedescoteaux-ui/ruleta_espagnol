"""Run with python3 -B research/scale/test_cost.py."""
import unittest
from cost import estimate


class CostScenarios(unittest.TestCase):
    def test_edited_batch(self):
        row = estimate(100, 600, 200, 20, 5, 5)
        self.assertEqual(row['recurring_minutes_per_100'], 5)
        self.assertEqual(row['first_batch_minutes_per_100'], 15)
        self.assertEqual(row['break_even_useful_outputs'], 300)
        self.assertEqual(row['recurring_saving_pct'], 40)

    def test_no_savings(self):
        for time in (15, 60):
            row = estimate(100, 600, 200, 20, time, 5)
            self.assertIsNone(row['break_even_useful_outputs'])
            self.assertLessEqual(row['recurring_saving_pct'], 0)

    def test_unsupported_or_unmeasured(self):
        row = estimate(0, 100, 10, 1, 20, 15)
        self.assertIsNone(row['recurring_minutes_per_100'])
        self.assertEqual(row['recurring_seconds'], 30)
        self.assertNotIn('break_even_useful_outputs', row)
        self.assertNotIn('recurring_saving_pct', estimate(20, 30, 40, 1, 60, None))


if __name__ == '__main__':
    unittest.main()
