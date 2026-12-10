"""Simulation-only recovery and communication integrity checks."""
from dataclasses import replace
from temporal_supervisor import Frame, Supervisor
import json

def run():
    faults = {
        "emergency": {"emergency": True},
        "occlusion": {"healthy": False},
        "stale": {"sensor_time": 0.0},
        "future_timestamp": {"sensor_time": 2.0},
        "nonfinite": {"probability": float("nan")},
        "invalid_probability": {"probability": 1.1},
        "separation": {"distance": 0.2},
        "duplicate_clock": {"time": 0.9},
        "communication_gap": {"time": 1.4, "sensor_time": 1.4},
    }
    results = {}
    for name, changes in faults.items():
        s = Supervisor()
        def frame(t, **kw):
            return Frame(t,t,2.,0.,.95,.1,consent=True,**kw)
        for i in range(10):
            s.step(frame(i/10,reset=i==0))
        fault = s.step(replace(frame(1.,reset=True),**changes))
        assert fault.state == "STOP" and not fault.motion_authorized
        t = 1.4 if name == "communication_gap" else 1.
        held = s.step(frame(t+.1))
        assert held.state == "STOP"
        reset = s.step(frame(t+.2,reset=True))
        assert reset.state == "OBSERVE" and reset.reason == "RESET_ACCEPTED"
        decisions = [s.step(frame(t+.3+i*.1)) for i in range(15)]
        assert all(not d.motion_authorized for d in decisions)
        results[name] = {"fault":fault.state,"held":held.state,"reset":reset.reason,
                         "cue_offers_after_reset":sum(d.state=="OFFER_CUE" for d in decisions)}
    return {"scope":"synthetic software only","cases":results}

if __name__ == "__main__":
    print(json.dumps(run(),indent=2))
