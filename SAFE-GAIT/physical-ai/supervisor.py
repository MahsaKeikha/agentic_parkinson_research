"""Simulation-only cue supervisor. No actuator interface."""
from dataclasses import dataclass
from math import isfinite

@dataclass(frozen=True)
class Observation:
    age: float
    probability: float
    uncertainty: float
    separation: float
    protective_fault: bool = False
    consent: bool = False

def decide(o):
    # Illustrative thresholds, not clinically or mechanically validated.
    if not all(isfinite(x) for x in (o.age,o.probability,o.uncertainty,o.separation)):
        return "STOP"
    if o.protective_fault or not 0 <= o.age <= .2 or o.separation < 1.0:
        return "STOP"
    if not 0 <= o.probability <= 1 or not 0 <= o.uncertainty <= 1:
        return "STOP"
    if o.uncertainty > .2:
        return "ABSTAIN"
    return "OFFER_CUE" if o.consent and o.probability >= .8 else "OBSERVE"

if __name__ == "__main__":
    from itertools import product
    from collections import Counter
    counts = Counter()
    for age,p,u,d,f,c in product([0,.3],[.1,.9],[.1,.5],[.5,2],[False,True],[False,True]):
        o = Observation(age,p,u,d,f,c)
        a = decide(o)
        if f or age>.2 or d<1:
            assert a=="STOP"
        if a=="OFFER_CUE":
            assert c and p>=.8 and u<=.2
        counts[a]+=1
    print(dict(sorted(counts.items())))
