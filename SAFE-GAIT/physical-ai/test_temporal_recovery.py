"""Regression tests for temporal cue recovery; simulation only."""
import unittest
from temporal_supervisor import Frame, Supervisor

class TemporalRecovery(unittest.TestCase):
    def test_recovery_and_refractory(self):
        s = Supervisor()
        def step(i, **kw):
            t = i / 10
            return s.step(Frame(t,t,2.,0.,.95,.1,**({"consent":True}|kw)))
        self.assertEqual(step(0,reset=True).state,"OBSERVE")
        first = [i for i in range(1,20) if step(i).state=="OFFER_CUE"]
        self.assertEqual(len(first),1)
        self.assertEqual(step(20,emergency=True).state,"STOP")
        self.assertEqual(step(21).state,"STOP")
        self.assertEqual(step(22,reset=True).reason,"RESET_ACCEPTED")
        later = []
        for i in range(23,100):
            d = step(i)
            self.assertFalse(d.motion_authorized)
            if d.state=="OFFER_CUE":
                later.append(i)
        self.assertTrue(later)
        self.assertGreaterEqual(later[0]-first[0],50)

if __name__ == "__main__":
    unittest.main()
