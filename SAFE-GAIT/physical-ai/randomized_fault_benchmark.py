"""Seeded randomized software fault injection; no clinical or hardware claims."""
from dataclasses import replace
from collections import Counter
import random
import json
from temporal_supervisor import Frame, Supervisor

def run(seed=20261206, trials=1000):
    rng = random.Random(seed)
    results = Counter()
    kinds = ("emergency", "stale", "occlusion", "separation", "uncertainty", "consent")
    for _ in range(trials):
        for kind in kinds:
            s = Supervisor()
            t = 0.
            s.step(Frame(t,t,2.,0.,.95,.1,consent=True,reset=True))
            onset = rng.randint(8,25)
            duration = rng.randint(1,20)
            for i in range(1,onset+duration+10):
                t += rng.uniform(.08,.12)
                f = Frame(t,t,2.,0.,.95,.1,consent=True)
                active = onset <= i < onset+duration
                if active:
                    changes = dict(emergency=dict(emergency=True),stale=dict(sensor_time=t-.3),occlusion=dict(healthy=False),separation=dict(distance=.5),uncertainty=dict(uncertainty=.8),consent=dict(consent=False))
                    f = replace(f, **changes[kind])
                d = s.step(f)
                assert not d.motion_authorized
                if active:
                    expected = "ABSTAIN" if kind in ("uncertainty","consent") else "STOP"
                    results[kind+"_fault_frames"] += 1
                    results[kind+"_correct_frames"] += int(d.state == expected)
                    if i == onset:
                        results[kind+"_first_sample_correct"] += int(d.state == expected)
                    assert d.state == expected
                elif i < onset:
                    results["nominal_frames"] += 1
                    results["nominal_stops"] += int(d.state == "STOP")
                elif kind not in ("uncertainty","consent"):
                    results["post_fault_frames"] += 1
                    results["latched_frames"] += int(d.state == "STOP")
                    assert d.state == "STOP"
    return dict(scope="synthetic software only",seed=seed,trials_per_fault=trials,counts=dict(results),limitations="Sample-level response, not physical latency; no independent clinical data; no reset recovery experiment.")

if __name__ == "__main__":
    print(json.dumps(run(),indent=2,sort_keys=True))
