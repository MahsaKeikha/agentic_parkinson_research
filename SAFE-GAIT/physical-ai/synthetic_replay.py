"""Synthetic software scenarios only; no patient data or actuator control."""
from dataclasses import replace
from collections import Counter
import json
from temporal_supervisor import Frame, Supervisor

def run():
    results = {}
    for scenario in ("nominal","emergency","stale","occlusion","approach","uncertain","withdraw_consent"):
        supervisor = Supervisor()
        counts = Counter()
        trace = []
        for i in range(101):
            t = i / 10
            f = Frame(t,t,2.,0.,.95,.1,consent=True,reset=i==0)
            if 20 <= i < 40:
                faults = {"emergency":dict(emergency=True),
                          "stale":dict(sensor_time=t-1),
                          "occlusion":dict(healthy=False),
                          "approach":dict(distance=.6,closing_speed=.8),
                          "uncertain":dict(uncertainty=.7),
                          "withdraw_consent":dict(consent=False)}
                f = replace(f, **faults.get(scenario,{}))
            d = supervisor.step(f)
            assert not d.motion_authorized
            if 20 <= i < 40 and scenario != "nominal":
                expected = "ABSTAIN" if scenario in ("uncertain","withdraw_consent") else "STOP"
                assert d.state == expected, (scenario,i,d)
            if i >= 40 and scenario in ("emergency","stale","occlusion","approach"):
                assert d.state == "STOP"
            counts[d.state] += 1
            trace.append(dict(t=t,state=d.state,reason=d.reason))
        results[scenario] = dict(counts=dict(counts),trace=trace)
    return dict(scope="synthetic software replay",step_seconds=.1,scenarios=results)

if __name__ == "__main__":
    print(json.dumps(run(),indent=2))
