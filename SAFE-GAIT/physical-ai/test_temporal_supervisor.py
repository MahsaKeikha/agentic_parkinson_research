import unittest
from dataclasses import replace
from temporal_supervisor import Frame, Supervisor

def frame(t, **kw):
    return replace(Frame(t,t,2.0,0.,.95,.1,consent=True), **kw)

class SafetyTests(unittest.TestCase):
    def test_startup_and_latch(self):
        s=Supervisor()
        self.assertEqual(s.step(frame(0)).state,"STOP")
        self.assertEqual(s.step(frame(.1,reset=True)).state,"OBSERVE")
        self.assertEqual(s.step(frame(.2,emergency=True)).state,"STOP")
        self.assertEqual(s.step(frame(.3)).state,"STOP")
        self.assertEqual(s.step(frame(.4,reset=True)).state,"OBSERVE")

    def test_faults_override_reset(self):
        for fault in (dict(healthy=False),dict(emergency=True),dict(distance=.5),
                      dict(sensor_time=-1),dict(probability=float("nan")),
                      dict(uncertainty=1.1),dict(closing_speed=2.0)):
            s=Supervisor()
            self.assertEqual(s.step(frame(0,reset=True,**fault)).state,"STOP")

    def test_clock_and_watchdog(self):
        for t in (0.,-.1,.3):
            s=Supervisor()
            s.step(frame(0,reset=True))
            self.assertEqual(s.step(frame(t)).state,"STOP")

    def test_confirmation_and_refractory(self):
        s=Supervisor()
        s.step(frame(0,reset=True))
        decisions=[s.step(frame(i/10)) for i in range(1,51)]
        self.assertEqual(sum(d.state=="OFFER_CUE" for d in decisions),1)
        self.assertFalse(any(d.motion_authorized for d in decisions))

    def test_consent_and_uncertainty(self):
        for fault in (dict(consent=False),dict(uncertainty=.5)):
            s=Supervisor()
            s.step(frame(0,reset=True))
            self.assertEqual(s.step(frame(.1,**fault)).state,"ABSTAIN")

if __name__=="__main__":
    unittest.main()
